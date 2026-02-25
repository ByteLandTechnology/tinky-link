[README.md](README.md) / [README.zh-CN.md](README.zh-CN.md) / [README.ja-JP.md](README.ja-JP.md)

# tinky-link

`tinky-link` は、Tinky のターミナル UI 用 `Link` コンポーネントです。OSC 8 を
サポートする端末ではクリック可能リンクを出力し、未対応時は安全なプレーン
テキストとしてフォールバックします。

## プロジェクトの位置づけ

この `Link` は、OSC 8 の扱いを UI 側の分散実装から切り離し、ターミナル
で使うハイパーリンクを一元化するための軽量コンポーネントです。`validateHref`
や OSC 8 ラッパーなどのユーティリティも同時に提供します。

## コア機能

- OSC 8 が有効な端末でクリック可能リンクを描画。
- href の標準化と安全性検証。
- 不正な href に対して、プレーンテキスト表示か例外送出を選択可能。
- スクリーンリーダー対応（`aria-label`, `aria-hidden`）。
- `tinky-theme` との統合で安全状態を反映したテーマ制御。
- 統合しやすい低レイヤー API をエクスポート。

## インストールとクイックスタート

実際のパッケージ名に合わせて依存を入れてください（例）：

```bash
npm install tinky-link tinky tinky-theme react
```

```tsx
import { render } from "tinky";
import { Link } from "tinky-link";

function App() {
  return <Link href="https://example.com/docs">ドキュメントを開く</Link>;
}

render(<App />);
```

## Link の props と公開 API

### `Link` props

| プロパティ           | 型                                 | デフォルト      | 説明                                             |
| -------------------- | ---------------------------------- | --------------- | ------------------------------------------------ |
| `href`               | `string \| URL`                    | 必須            | リンク先。                                       |
| `children`           | `ReactNode`                        | 正規化した href | 表示ラベル。未指定時は href を使用。             |
| `variant`            | `"primary" \| "muted" \| "danger"` | `"primary"`     | 視覚バリアント。                                 |
| `disabled`           | `boolean`                          | `false`         | ハイパーリンク処理を無効化して通常テキスト表示。 |
| `showHref`           | `boolean`                          | `false`         | 非ハイパーリンク時に `(<href>)` を表示。         |
| `unsafeHrefBehavior` | `"render-text" \| "throw"`         | `"render-text"` | 安全性検証に失敗したときの方針。                 |
| `wrap`               | `TextProps["wrap"]`                | `"wrap"`        | 内部 `Text` の折返し設定。                       |
| `aria-label`         | `string`                           | `undefined`     | スクリーンリーダー向けラベル。                   |
| `aria-hidden`        | `boolean`                          | `undefined`     | `true` で読み上げ対象外。                        |

### 公開 API

エントリーポイントからは以下が利用できます。

- `Link`, `LinkProps`
- `useHyperlinkSupport`
- `normalizeHref`, `validateHref`, `HrefValidationReason`, `HrefValidationResult`, `LinkHref`
- `OSC8_PREFIX`, `wrapWithOsc8`
- テーマ関連: `LINK_COMPONENT_NAME`, `defaultLinkTheme`, `LinkComponentTheme`,
  `LinkTheme`, `LinkThemeProps`, `LinkVariant`

## セキュリティモデル

`Link` は OSC 8 に埋め込む前に href を検証します。

`validateHref(rawHref)` は次の順で判定します。

1. 入力の正規化（`string` / `URL` を文字列化し trim）。
2. 空文字を拒否、理由 `"empty"`。
3. OSC 終端文字（`BEL`、`ESC\\`、`\u009C`）を拒否。
4. 制御文字（C0/C1）を拒否。

安全でない場合の挙動:

- `unsafeHrefBehavior="render-text"`（既定）: プレーンテキストで表示。
- `unsafeHrefBehavior="throw"`: `Unsafe href rejected (<reason>)` を throw。
- ターミナル非対応か `disabled=true` の場合も OSC 8 を使わず表示。

## ターミナル対応判定ロジック

`useHyperlinkSupport()` は以下の順で判定します。

1. `FORCE_HYPERLINK` を環境変数で確認。
   - `"1"` で強制有効
   - `"0"` で強制無効
2. `useTermcap().terminalName` を取得して既知端末名を照合。
   対応名: `kitty`, `wezterm`, `iterm`, `xterm`, `alacritty`, `ghostty`,
   `contour`, `foot`, `vscode`, `tabby`, `hyper`, `mintty`
3. 環境変数でのフォールバック。
   - `WT_SESSION`
   - `ITERM_SESSION_ID`
   - `TERM_PROGRAM` が `iTerm.app` / `WezTerm` / `vscode` / `Hyper` / `mintty`
   - `VTE_VERSION >= 5000`
4. 既定値 `false`

リンクはこの判定結果とスクリーンリーダー状態を見て OSC 8 の有無を決定します。

## テーマカスタマイズ

コンポーネントキーは `LINK_COMPONENT_NAME`（`"Link"`）です。
スタイルスロットは `container`, `label`, `href`。
以下のランタイムプロパティを参照できます。
`variant`, `disabled`, `showHref`, `isUnsafe`, `isHyperlinkEnabled`。

```tsx
import { ThemeProvider } from "tinky-theme";
import { Link, defaultLinkTheme } from "tinky-link";

const appTheme = {
  components: {
    Link: {
      ...defaultLinkTheme,
      styles: {
        ...defaultLinkTheme.styles,
        label: (props) => ({
          ...defaultLinkTheme.styles.label(props),
          color: props.isUnsafe ? "yellow" : "green",
          bold: props.isHyperlinkEnabled,
        }),
      },
    },
  },
};

function App() {
  return (
    <ThemeProvider theme={appTheme}>
      <Link href="https://example.com">テーマを上書きしたリンク</Link>
    </ThemeProvider>
  );
}
```

## 開発コマンド

このリポジトリの `package.json` にあるスクリプトは以下のみ利用してください。

- `npm run test`
- `npm run lint`
- `npm run docs`
- `npm run build`
- `npm run demo`（`demo/index.mjs` を実行）

## ライセンス

MIT License です。詳細は `LICENSE` を参照してください。
