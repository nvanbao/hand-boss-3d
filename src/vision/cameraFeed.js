/**
 * Khởi tạo và quản lý luồng Webcam (lật gương qua CSS, giới hạn 640x480 tối ưu FPS).
 */
let activeStream = null;

function mapCameraError(error) {
  const name = error?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Bạn đã từ chối quyền Camera. Hãy cấp quyền rồi thử lại.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'Không tìm thấy thiết bị Camera trên máy.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Camera đang được ứng dụng khác sử dụng.';
  }
  return error?.message || 'Không thể khởi động Camera.';
}

export async function startCamera(videoEl, signal) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error(
      'Trình duyệt không hỗ trợ Camera (hoặc cần mở qua HTTPS / localhost).'
    );
  }

  stopCamera(videoEl);

  const constraints = {
    audio: false,
    video: {
      facingMode: 'user',
      width: { ideal: 480, max: 480 },
      height: { ideal: 360, max: 360 },
      frameRate: { ideal: 30 }
    }
  };

  try {
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia(constraints);
    } catch (error) {
      if (signal?.aborted || error.name !== 'OverconstrainedError') throw error;
      // Some webcams expose only fixed resolutions.
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false, video: { facingMode: 'user', width: 480, height: 360, frameRate: 30 }
      });
    }
    if (signal?.aborted) {
      for (const track of stream.getTracks()) track.stop();
      throw signal.reason;
    }
    activeStream = stream;

    videoEl.srcObject = stream;
    videoEl.playsInline = true;
    videoEl.muted = true;
    videoEl.autoplay = true;

    await new Promise((resolve, reject) => {
      const onReady = () => {
        cleanup();
        resolve();
      };
      const onError = (err) => {
        cleanup();
        reject(err);
      };
      const cleanup = () => {
        videoEl.removeEventListener('loadedmetadata', onReady);
        videoEl.removeEventListener('error', onError);
        signal?.removeEventListener('abort', onError);
      };

      if (videoEl.readyState >= 1) {
        resolve();
        return;
      }
      videoEl.addEventListener('loadedmetadata', onReady, { once: true });
      videoEl.addEventListener('error', onError, { once: true });
      signal?.addEventListener('abort', onError, { once: true });
    });

    await videoEl.play();
    return {
      width: videoEl.videoWidth,
      height: videoEl.videoHeight
    };
  } catch (error) {
    if (!signal?.aborted) stopCamera(videoEl);
    throw new Error(mapCameraError(error));
  }
}

export function stopCamera(videoEl) {
  if (activeStream) {
    for (const track of activeStream.getTracks()) {
      track.stop();
    }
    activeStream = null;
  }
  if (videoEl) {
    videoEl.srcObject = null;
  }
}

export function isCameraReady(videoEl) {
  return Boolean(
    activeStream &&
      videoEl &&
      videoEl.readyState >= 2 &&
      videoEl.videoWidth > 0 &&
      videoEl.videoHeight > 0
  );
}

/**
 * Đăng ký callback chỉ chạy khi thực sự có video frame mới.
 * Ưu tiên requestVideoFrameCallback, fallback về requestAnimationFrame + currentTime.
 */
export function subscribeVideoFrames(videoEl, onFrame) {
  let cancelled = false;
  let lastVideoTime = -1;
  let lastSample = -Infinity;
  let handle = null;
  const hasRVFC =
    videoEl && typeof videoEl.requestVideoFrameCallback === 'function';

  function sample(now) {
    if (!isCameraReady(videoEl) || now-lastSample < 30 || videoEl.currentTime === lastVideoTime) return;
    lastSample = now;
    lastVideoTime = videoEl.currentTime;
    onFrame(now);
  }

  function scheduleNext() {
    if (cancelled) return;
    if (hasRVFC) {
      handle = videoEl.requestVideoFrameCallback((now) => {
        if (cancelled) return;
        sample(now);
        scheduleNext();
      });
    } else {
      handle = requestAnimationFrame((now) => {
        if (cancelled) return;
        sample(now);
        scheduleNext();
      });
    }
  }

  scheduleNext();

  return () => {
    cancelled = true;
    if (handle === null) return;
    if (hasRVFC && typeof videoEl.cancelVideoFrameCallback === 'function') {
      videoEl.cancelVideoFrameCallback(handle);
    } else {
      cancelAnimationFrame(handle);
    }
    handle = null;
  };
}
