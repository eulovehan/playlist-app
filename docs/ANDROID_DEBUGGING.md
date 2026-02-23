# Android 실시간 디버깅

**`npm run android` 한 번으로 Metro + 앱이 같이 떠서, 이 상태에서 코드 수정·저장 시 실시간 반영(Fast Refresh)과 디버깅이 모두 가능합니다.**

---

## 1. 실시간 반영 (Fast Refresh) — `npm run android`로 가능

1. 에뮬레이터를 **먼저** 켜거나, 실제 기기를 USB로 연결한 뒤 **USB 디버깅**을 켭니다.
2. 터미널에서 **한 번만** 실행 (이 터미널은 계속 켜 둡니다):
   ```bash
   npm run android
   ```
3. Metro가 뜨고 앱이 에뮬레이터/기기에서 실행되면, **그 터미널을 닫지 말고** 코드를 수정한 뒤 저장합니다.
4. 저장하면 **Fast Refresh**로 앱이 자동 갱신됩니다.

> ⚠️ **실시간이 안 되면**: 아래 [실시간 반영이 안 될 때](#실시간-반영이-안-될-때)를 확인하세요.

---

### 실시간 반영이 안 될 때

| 확인 | 설명 |
|------|------|
| **Metro 터미널 유지** | `npm run android`를 실행한 터미널을 **끄지 마세요**. Metro가 떠 있어야 Fast Refresh가 동작합니다. |
| **수정한 파일** | `.tsx`, `.ts`, `.js` 등 **JS/TS 코드**만 저장 시 반영됩니다. `app.json`, 네이티브 폴더, `package.json` 의존성 변경 후에는 앱을 다시 빌드해야 할 수 있습니다. |
| **개발자 메뉴** | 에뮬레이터에서 `Ctrl + M` → **Enable Fast Refresh**가 켜져 있는지 확인합니다. |
| **한 번 리로드** | 그래도 안 되면 개발자 메뉴(`Ctrl + M`)에서 **Reload** 한 번 누른 뒤, 다시 코드 수정·저장해 보세요. |
| **실기기** | USB 연결이면 그대로 동작합니다. Wi‑Fi만 쓰는 경우 같은 네트워크여야 합니다. |

---

## 2. 디버거 연결 (콘솔 / 브레이크포인트)

### 방법 A: 개발자 메뉴 → 디버거

1. **에뮬레이터**: `Ctrl + M` (Windows) 또는 `Cmd + M` (Mac)  
   **실기기**: 기기를 흔들기
2. 메뉴에서 **"Open Debugger"** 또는 **"Debug with Chrome"** 선택
3. 브라우저에서 열리는 페이지에서 **Console**, **Sources**(브레이크포인트) 사용

### 방법 B: 터미널에서 디버거 URL만 열기

Metro가 떠 있는 상태에서 터미널에 안내되는 디버거 URL을 브라우저에서 열어도 됩니다.

---

## 3. 유용한 개발자 메뉴 항목

| 항목 | 설명 |
|------|------|
| **Reload** | JS 번들 전체 다시 로드 |
| **Enable Fast Refresh** | 실시간 반영 켜기/끄기 |
| **Open Debugger** | Chrome DevTools로 디버깅 |
| **Show Perf Monitor** | FPS, 메모리 등 간단 모니터 |

---

## 4. 로그 보기

- **Metro 터미널**: `console.log` 등이 여기 출력됩니다.
- **Android 로그** (선택):
  ```bash
  adb logcat *:S ReactNative:V ReactNativeJS:V
  ```

이 설정으로 코드 수정 시 실시간 반영과 디버깅을 함께 사용할 수 있습니다.
