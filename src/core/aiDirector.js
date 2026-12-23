import { isAudioMuted } from '../audio/audioEngine.js';

/**
 * AI Boss thích nghi (Adaptive AI Director) + Jarvis-style Tactical Comms.
 * Nếu người chơi spam bắn cơ bản liên tục -> AI bật Giáp Chống Đạn, buộc người chơi Vung tay CHÉM hoặc ULTI phá giáp!
 */
export function createAIDirector({ onMessage, onShieldChange } = {}) {
  let spamAttackCount = 0;
  let shieldActive = false;
  let lastSpeakAt = 0;

  function notify(text, variant = 'info', speakText = null) {
    onMessage?.(text, variant);

    if (
      speakText &&
      !isAudioMuted() &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window
    ) {
      const now = performance.now();
      if (now - lastSpeakAt > 2400) {
        lastSpeakAt = now;
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(speakText);
          utter.lang = 'en-US';
          utter.rate = 1.15;
          utter.pitch = 0.9;
          utter.volume = 0.65;
          window.speechSynthesis.speak(utter);
        } catch {
          // Ignore speech errors
        }
      }
    }
  }

  return {
    isShielded() {
      return shieldActive;
    },
    reset() {
      spamAttackCount = 0;
      shieldActive = false;
      onShieldChange?.(false);
    },
    recordBasicAttack() {
      if (shieldActive) return;
      spamAttackCount += 1;
      if (spamAttackCount >= 4) {
        shieldActive = true;
        spamAttackCount = 0;
        onShieldChange?.(true);
        notify(
          '🧠 AI BOSS THÍCH NGHI: Đã bật giáp chống đạn! Vung tay CHÉM để phá giáp!',
          'warn',
          'Boss adapted. Shield active. Slash to break!'
        );
      }
    },
    breakShield() {
      if (!shieldActive) return false;
      shieldActive = false;
      spamAttackCount = 0;
      onShieldChange?.(false);
      notify(
        '💥 PHÁ GIÁP AI THÀNH CÔNG! Gây sát thương CRIT!',
        'crit',
        'Shield shattered! Critical hit!'
      );
      return true;
    },
    notifyTelegraph() {
      notify(
        '⚠️ AI QUÉT ĐÒN: Nắm 2 tay PARRY hoặc nghiêng tay NÉ ĐÒN!',
        'warn',
        'Incoming attack. Parry or dodge!'
      );
    },
    notifyDodge() {
      notify('⚡ NÉ ĐÒN HOÀN HẢO (SPATIAL DODGE)!', 'crit', 'Perfect dodge!');
    },
    notifyParry() {
      spamAttackCount = 0;
      notify('🛡️ PHẢN ĐÒN CHUẨN XÁC!', 'crit', 'Parry successful!');
    },
    notifyPhase2() {
      notify('🔥 CẢNH BÁO: TITAN ĐÃ KÍCH HOẠT PHASE 2!', 'warn', 'Warning! Phase two!');
    },
    notifyClash() {
      notify(
        '⚡ ĐỌ CHƯỞNG KAMEHAMEHA: Xòe 2 tay đẩy hết lực!',
        'crit',
        'Beam clash! Push with both palms!'
      );
    }
  };
}
