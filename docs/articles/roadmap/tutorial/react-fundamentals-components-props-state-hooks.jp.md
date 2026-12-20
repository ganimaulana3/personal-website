<!--
  記事メタデータ（管理画面で入力し、本文には貼り付けないこと）:
  Slug       : react-fundamentals-components-props-state-hooks
  Title      : React の基礎：コンポーネント・Props・State・Hooks
  Excerpt    : このサイト全体で使っている React の土台を解説します。関数としてのコンポーネント、入力としての props、インタラクティブ性を生む useState、同期のための useEffect、パフォーマンスのための useMemo/useCallback。
  Category   : tutorial
  Tags       : roadmap, level-1, react, hooks, usestate, useeffect, usememo, usecallback, frontend
  Related    : modern-javascript-modules-async-array-methods, flexbox-grid-responsive-design
  SEO title  : React の基礎：コンポーネント・Props・State・Hooks
  SEO desc   : 実際のコードで React の基礎を学びます。コンポーネントと props、useState、クリーンアップ付きの useEffect、派生データの useMemo、安定した参照を保つ useCallback を解説します。
-->

これまでの2本の記事では CSS と JavaScript を扱いました。今回は React に入りますが、「理論上の」React ではありません。基礎となる概念はほぼすべてこのリポジトリにあるので、コードから直接読み解いていきます。

**この記事で学べること：**

- コンポーネントとは何か、props はどう機能するか
- `useState` を使う場面と、「インタラクティブ」の意味
- `useEffect` のパターンとクリーンアップ関数
- `useMemo` と `useCallback` の違いと、本当に必要になる場面

## コンポーネントと props：UI を返す関数

React では、**コンポーネントは JSX を返すただの関数**です。クラスも `render()` もありません。関数だけで十分です。

```tsx
export default function SkillsCard({ skills }: { skills?: SkillData[] }) {
  const items = (skills ?? [])
    .filter((s) => s.isFeatured)
    .slice(0, 8)
    .map((s) => ({ name: s.name, iconKey: s.iconKey }));
  ...
}
```

*`components/SkillsCard.tsx` より。*

押さえておきたい点は次のとおりです。

- **props は第1引数です。** `SkillsCard` は省略可能な配列 `skills`（`skills?`）を受け取り、描画用の `items` に変換します。
- TypeScript は関数のシグネチャで props に型を付けます。`{ skills }: { skills?: SkillData[] }` は「`SkillData[]` 型の省略可能な `skills` フィールドを持つオブジェクトを受け取る」という意味です。別途 `propTypes` を用意する必要はありません。
- `export default` は、`import SkillsCard from "@/components/SkillsCard"` のように1つずつ import するコンポーネントで使います。

### props には React 要素も渡せる

より豊かな props の例は `components/TimelineCard.tsx` にあります。このコンポーネントは `title`、`icon`（`ReactNode`）、`items` を受け取り、3つすべてを描画します。親（`HomeContent`）はデータを渡すだけです。

```tsx
<TimelineCard
  title={dict.home.careerTitle}
  icon={<Briefcase className="h-5 w-5" />}
  items={getTimelinePreviewItems(timelineItems, "career", locale, 2)}
/>
```

注目すべきは `icon` です。props は文字列や数値である必要はありません。React 要素そのもの（`<Briefcase />`）も渡せるので、親は*何を*表示するかを決め、子は*どこに*表示するかを決めます。

### `key` と再マウント

`TypewriterText.tsx` のファイル末尾には、ちょっとした工夫があります。

```tsx
const segmentsKey = props.segments.map((s) => s.text).join("\0");
return <TypewriterInner key={segmentsKey} {...props} />;
```

`key` は通常、React がリスト内のアイテムを識別するために使います。ここではもう少し工夫した使い方をしています。`segments` が変わると（たとえば言語を切り替えたとき）`key` も変わるため、React は `TypewriterInner` を**再マウント**し、内部の `useState` はすべて初期値に戻ります。

この工夫がなければ、タイプライターのアニメーションは意味をなさなくなった古い state のまま動き続けてしまいます。

## useState：インタラクティブ性の源

React コンポーネントには、静的なもの（サーバーコンポーネント。Level 2 で扱います）と**インタラクティブ**なもの（クライアントコンポーネント）があります。インタラクティブにするには2つ必要です。ファイル1行目の `"use client"` と、現在の状況を記憶する state です。

最もシンプルな例は `HomeContent.tsx` にあります。

```tsx
const [resumeOpen, setResumeOpen] = useState(false);
```

- `useState(false)` は2つのものを返します。現在の値（`resumeOpen`）と、それを変更する関数（`setResumeOpen`）です。
- CV ボタンをクリックすると `setResumeOpen(true)` が呼ばれます。React は新しい値でコンポーネントを再レンダーし、`{resumeOpen && <ResumeSheet ... />}` が表示されます。
- state はコンポーネントが再レンダーされる理由です。DOM を手作業で書き換えることはしません。state を変更すれば、React が何を表示すべきかを計算し直します。

### 連携する state

`TypewriterText.tsx` は、4つの state が連携する、より複雑なケースです。

```tsx
const [segmentIndex, setSegmentIndex] = useState(0);
const [charCount, setCharCount] = useState(segments[0]?.text.length ?? 0);
const [deleting, setDeleting] = useState(true);
const [started, setStarted] = useState(false);
```

- `segmentIndex`：どのテキストを表示しているか
- `charCount`：何文字まで表示されているか
- `deleting`：削除モードか入力モードか
- `started`：アニメーションが開始したかどうか

これはよくあるパターンです。複雑な state は、巨大な1つの state オブジェクトではなく、それぞれが1つの役割を持つ小さな値に分割します。

> **実践的なルール：** props や他の state から計算できる値は、state にしないでください。変数 `current = segments[segmentIndex]` は `useState` を使わず直接計算しています。これは*派生した値*であり、信頼できる情報源ではないからです。

## useEffect：外の世界と同期する

`useEffect` は**レンダーの後**にコードを実行します。タイマー、購読、ブラウザ API、クリーンアップが必要なリソースなど、レンダー中にはできない処理のためのものです。

### パターン1：クリーンアップ付きのタイマー

```tsx
useEffect(() => {
  const timer = setTimeout(() => {
    setCharCount((prev) => prev + (deleting ? -1 : 1));
  }, deleting ? deleteSpeed : delay);
  return () => clearTimeout(timer);
}, [started, deleting, charCount, ...]);
```

*`TypewriterText.tsx` より。*

- 末尾の**依存配列**は、effect がいつ再実行されるかを決めます。配列内の値のいずれかが変わるたびに再実行されます。
- **return する関数がクリーンアップです。** 次の effect が実行される前（またはコンポーネントのアンマウント時）に、React がこれを呼び出します。ここでは `clearTimeout` が古いタイマーをキャンセルし、2つのタイマーが同時に動かないようにしています。これによりメモリリークや「state update on unmounted component」のバグを防げます。

### パターン2：リソースのライフサイクル

```tsx
useEffect(() => {
  engineRef.current = new PreviewEngine();
  engineRef.current.setOnEnded(() => setPlaying(false));
  return () => {
    engineRef.current?.dispose();
    engineRef.current = null;
  };
}, []);
```

*`SlowedReverbTool.tsx` より。*

`PreviewEngine` は Web Audio のエンジンで、オーディオ接続を保持するコストの高いリソースです。**空**の依存配列（`[]`）は「マウント時に一度だけ実行する」という意味です。クリーンアップでは `dispose()` を呼び、コンポーネントがなくなるときにリソースを解放します。

これこそが `useEffect` の役割です。外部リソースのセットアップとクリーンアップを対にします。

### パターン3：カスタムフック

カスタムフックは、`useState` と `useEffect` を1つにまとめたものです。

```ts
export function useScrolled(threshold = 8) {
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return scrolled;
}
```

*`hooks/use-scrolled.ts` より。*

カスタムフックは、**hooks を呼び出すただの関数**です。`useScrolled` はスクロールの state、リスナー、クリーンアップを `const scrolled = useScrolled()` という1回の呼び出しにまとめていて、どのコンポーネントでも使えます。

`use*` という接頭辞は技術的な必須条件ではありませんが、React DevTools と ESLint がその関数をフックとして認識するために必要です。

## useMemo：派生した値をキャッシュする

`useMemo(fn, deps)` は `fn` の結果を記憶し、`deps` が変わったときだけ再計算します。

```tsx
const itemIds = useMemo(() => items.map((i) => i.id), [items]);
```

*`components/admin/links/LinkList.tsx` より。*

なぜ必要なのでしょうか。`items.map(...)` は**レンダーのたびに新しい配列**を作るからです。新しい配列は参照が異なるため、それを受け取る子は props が変わったと判断し、無駄に再レンダーします。`useMemo` を使えば、`itemIds` は `items` が実際に変わったときだけ作り直されます。

問題は `map` の速度（軽い処理です）ではなく、**参照の安定性**です。値を dnd-kit の `SortableContext` に渡す場合や、`useEffect` や他の `useCallback` の依存値として使う場合に重要になります。メモ化しないと、依存値が「常に新しい」ために effect が何度も実行され続けることがあります。

同じパターンは `AssetList.tsx`（`assetIds`）、`AssetEditor.tsx`（`currentJson`）、`FeaturesSection.tsx`（`kindFeatures`、`counts`）にもあります。

## useCallback：関数をキャッシュする

`useCallback(fn, deps)` は関数版の `useMemo` です。レンダーをまたいで同じ関数の参照を返します。

```tsx
const handleFile = useCallback(
  async (file: File) => { ... },
  [/* deps */]
);
```

*`components/tools/pdf-compress/PdfCompressTool.tsx` より。*

`handleFile` 関数は子コンポーネント（`CompressDropzone`）に渡されます。`useCallback` がないと、親がレンダーするたびに新しい関数が作られ、子は prop が変わったと判断して一緒に再レンダーします。`useCallback` を使えば、依存値が変わらない限り関数は「安定」したままです。

`SlowedReverbTool.tsx` と `EightDTool.tsx` には、このパターンがたくさんあります。十数個のハンドラー（`handleFile`、`handlePitchTempo`、`handleDownload` など）は、すべて子の操作コントロールに渡されるため、`useCallback` で包んでいます。

> **正直に言うと：** `useCallback` と `useMemo` を使えば自動的にコードが速くなるわけではありません。まずプロファイリングしましょう。小さなコンポーネントでは、メモ化のオーバーヘッドが効果を上回ることがあります。このリポジトリでは、子に渡す値や依存値として使う値という、適切な場所で使っています。

## おわりに

これらの概念は互いに補い合っています。

- **コンポーネント**は UI を関数に分割します。
- **props** はデータを下へ流します。
- **state** はインタラクティブな状況を記憶します。
- **effect** は、タイマー、オーディオエンジン、イベントリスナーなど、外の世界とコンポーネントをつなぎます。
- **memo と callback** は参照を安定させ、React が無駄な処理をしないようにします。

TypeScript、Tailwind/shadcn、アニメーションが残っているので、Level 1 はまだ終わりではありません。しかし React の土台はこれで揃いました。ここから先は、すべて理解を深めていく段階です。

**次回予告：** 次の Level 1 のトピックである TypeScript に進み、型がこれらすべてのコンポーネントをどのように安全に保つのかを見ていきます。