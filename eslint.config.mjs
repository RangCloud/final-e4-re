import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

// Next.js 16부터 `next lint`가 제거되어 ESLint 9 flat config 사용
export default defineConfig([
  ...nextVitals,
  {
    // React 19 / React Compiler 대비로 새로 추가된 규칙들.
    // 기존 코드가 작성될 당시엔 없던 규칙이라 우선 경고로 두고 점진적으로 리팩터링한다.
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/static-components": "warn",
      "react-hooks/error-boundaries": "warn",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
