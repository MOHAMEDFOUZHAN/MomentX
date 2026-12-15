"""
m'POSE · Background Removal Engine
Extracted and adapted from https://github.com/nadermx/backgroundremover (MIT License).
Combines U^2-Net deep saliency prediction (u2net.onnx) with PyMatting Closed-Form Alpha
Matting (estimate_alpha_cf + estimate_foreground_ml) and EXIF auto-orientation for
studio-grade portrait cutouts.
"""

import base64
import io
import json
import os
import sys
import numpy as np
from PIL import Image, ImageOps
from scipy.ndimage import binary_erosion

try:
    from pymatting.alpha.estimate_alpha_cf import estimate_alpha_cf
    from pymatting.foreground.estimate_foreground_ml import estimate_foreground_ml
    from pymatting.util.util import stack_images
    HAS_PYMATTING = True
except ImportError:
    HAS_PYMATTING = False

try:
    import onnxruntime as ort
    HAS_ORT = True
except ImportError:
    HAS_ORT = False

_ORT_SESSION = None
_INPUT_NAME = None


def _get_u2net_session():
    """Load and cache the U^2-Net ONNX session (same weights as nadermx/backgroundremover)."""
    global _ORT_SESSION, _INPUT_NAME
    if _ORT_SESSION is not None:
        return _ORT_SESSION, _INPUT_NAME

    if not HAS_ORT:
        raise RuntimeError("onnxruntime is not installed")

    model_path = os.environ.get(
        "U2NET_ONNX_PATH",
        os.path.expanduser(os.path.join("~", ".u2net", "u2net.onnx")),
    )

    if not os.path.exists(model_path):
        # Fallback: let rembg fetch/cache u2net.onnx if absent locally
        try:
            from rembg.session_factory import new_session
            rembg_sess = new_session("u2net")
            _ORT_SESSION = rembg_sess.inner_session
            _INPUT_NAME = _ORT_SESSION.get_inputs()[0].name
            return _ORT_SESSION, _INPUT_NAME
        except Exception as exc:
            raise FileNotFoundError(
                f"U^2-Net ONNX model not found at {model_path}: {exc}"
            ) from exc

    opts = ort.SessionOptions()
    opts.log_severity_level = 3
    _ORT_SESSION = ort.InferenceSession(
        model_path, sess_options=opts, providers=["CPUExecutionProvider"]
    )
    _INPUT_NAME = _ORT_SESSION.get_inputs()[0].name
    return _ORT_SESSION, _INPUT_NAME


def _norm_pred(pred: np.ndarray) -> np.ndarray:
    """Normalize raw saliency map to [0, 1] (extracted from u2net/detect.py)."""
    ma = float(np.max(pred))
    mi = float(np.min(pred))
    return (pred - mi) / (ma - mi + 1e-8)


def _predict_u2net_mask(img: Image.Image) -> Image.Image:
    """Run U^2-Net 320x320 ImageNet-normalized inference and return an 'L' saliency mask."""
    sess, input_name = _get_u2net_session()

    resized = img.resize((320, 320), Image.LANCZOS)
    arr = np.asarray(resized, dtype=np.float32) / 255.0
    mean = np.array([0.485, 0.456, 0.406], dtype=np.float32)
    std = np.array([0.229, 0.224, 0.225], dtype=np.float32)
    arr = (arr - mean) / std
    inp = arr.transpose((2, 0, 1))[np.newaxis, :, :, :]

    outputs = sess.run(None, {input_name: inp})
    pred = outputs[0][:, 0, :, :]
    normed = _norm_pred(pred).squeeze()
    mask_arr = np.clip(normed * 255.0, 0, 255).astype(np.uint8)
    mask = Image.fromarray(mask_arr, mode="L").resize(img.size, Image.LANCZOS)
    return mask


def alpha_matting_cutout(
    img: Image.Image,
    mask: Image.Image,
    foreground_threshold: int = 240,
    background_threshold: int = 10,
    erode_structure_size: int = 10,
    base_size: int = 1000,
) -> Image.Image:
    """
    Closed-form alpha matting refinement extracted directly from
    nadermx/backgroundremover/bg.py using PyMatting.
    """
    size = img.size

    img.thumbnail((base_size, base_size), Image.LANCZOS)
    mask = mask.resize(img.size, Image.LANCZOS)

    img_arr = np.asarray(img)
    mask_arr = np.asarray(mask)

    is_foreground = mask_arr > foreground_threshold
    is_background = mask_arr < background_threshold

    structure = None
    if erode_structure_size > 0:
        structure = np.ones((erode_structure_size, erode_structure_size), dtype=np.int64)

    is_foreground = binary_erosion(is_foreground, structure=structure)
    is_background = binary_erosion(is_background, structure=structure, border_value=1)

    trimap = np.full(mask_arr.shape, dtype=np.uint8, fill_value=128)
    trimap[is_foreground] = 255
    trimap[is_background] = 0

    # Guard against degenerate trimaps where foreground, background, or unknown is empty
    if not (np.any(trimap == 255) and np.any(trimap == 0)):
        return naive_cutout(img, mask).resize(size, Image.LANCZOS)

    img_normalized = img_arr / 255.0
    trimap_normalized = trimap / 255.0

    alpha = estimate_alpha_cf(img_normalized, trimap_normalized)
    foreground = estimate_foreground_ml(img_normalized, alpha)
    cutout = stack_images(foreground, alpha)

    cutout = np.clip(cutout * 255, 0, 255).astype(np.uint8)
    out_img = Image.fromarray(cutout)
    return out_img.resize(size, Image.LANCZOS)


def naive_cutout(img: Image.Image, mask: Image.Image) -> Image.Image:
    """Composite RGBA cutout directly from mask (from nadermx/backgroundremover/bg.py)."""
    empty = Image.new("RGBA", img.size, 0)
    return Image.composite(img, empty, mask.resize(img.size, Image.LANCZOS))


def remove_background_bytes(
    data: bytes,
    alpha_matting: bool = True,
    alpha_matting_foreground_threshold: int = 240,
    alpha_matting_background_threshold: int = 10,
    alpha_matting_erode_structure_size: int = 8,
    alpha_matting_base_size: int = 900,
    max_output_dim: int = 1280,
) -> bytes:
    """
    Remove background from raw image bytes and return PNG bytes with transparent alpha.
    Extracted and adapted from nadermx/backgroundremover/bg.py:remove().
    """
    try:
        img = Image.open(io.BytesIO(data))
        img = ImageOps.exif_transpose(img)
        img = img.convert("RGB")
    except Exception as exc:
        raise ValueError(f"Invalid image input: {exc}") from exc

    # Cap working dimension so 12MP mobile photos run fast and crisp for 1080x1350 framing
    if max(img.size) > max_output_dim:
        img.thumbnail((max_output_dim, max_output_dim), Image.LANCZOS)

    mask = _predict_u2net_mask(img)

    if alpha_matting and HAS_PYMATTING:
        try:
            cutout = alpha_matting_cutout(
                img,
                mask,
                alpha_matting_foreground_threshold,
                alpha_matting_background_threshold,
                alpha_matting_erode_structure_size,
                alpha_matting_base_size,
            )
        except Exception:
            cutout = naive_cutout(img, mask)
    else:
        cutout = naive_cutout(img, mask)

    bio = io.BytesIO()
    cutout.save(bio, "PNG", optimize=True)
    return bio.getvalue()


def remove_background_data_url(data_url: str, alpha_matting: bool = True) -> str:
    """Accept a base64 data URL (or raw base64), strip its background, return PNG data URL."""
    if "," in data_url and data_url.startswith("data:"):
        _, b64_part = data_url.split(",", 1)
    else:
        b64_part = data_url

    raw_bytes = base64.b64decode(b64_part)
    out_bytes = remove_background_bytes(raw_bytes, alpha_matting=alpha_matting)
    out_b64 = base64.b64encode(out_bytes).decode("ascii")
    return f"data:image/png;base64,{out_b64}"


if __name__ == "__main__":
    # CLI bridge mode used by Node server: reads JSON {"image": dataUrl, "alpha_matting": true} on stdin
    try:
        raw_stdin = sys.stdin.read()
        payload = json.loads(raw_stdin)
        img_data_url = payload.get("image", "")
        use_matting = bool(payload.get("alpha_matting", True))
        result_url = remove_background_data_url(img_data_url, alpha_matting=use_matting)
        sys.stdout.write(json.dumps({"status": "ok", "image": result_url}))
    except Exception as exc:
        sys.stdout.write(json.dumps({"status": "error", "message": str(exc)}))
        sys.exit(1)
