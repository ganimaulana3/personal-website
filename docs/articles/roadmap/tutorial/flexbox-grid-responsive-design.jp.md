<!--
  記事メタデータ（管理画面で入力し、本文には貼り付けないこと）:
  Slug       : flexbox-grid-responsive-design
  Title      : Flexbox・Grid・レスポンシブデザイン：この個人サイトを支えるレイアウト
  Excerpt    : ひとつのサイトがスマホでもデスクトップでも整って見えるのはなぜでしょうか。Flexbox と Grid の使い分け、使用している Tailwind のブレークポイント、意図して選んだモバイルファーストの設計など、レイアウトの仕組みを解説します。
  Category   : tutorial
  Tags       : roadmap, level-1, css, flexbox, grid, responsive-design, tailwind, frontend
  Related    : none（ロードマップ Level 1 のトピック。次のレベル：React の基礎）
  SEO title  : Flexbox・Grid・レスポンシブデザイン：この個人サイトのレイアウト手法
  SEO desc   : 実際のコードで Flexbox、Grid、レスポンシブデザインを学びます。Tailwind のブレークポイント、モバイルファーストのパターン、マークアップを2通り描画すべき場面も解説します。
-->

このサイトは一見シンプルです。ホーム、プロジェクト一覧、いくつかのオーディオツールがあるだけです。しかしその裏には、一貫したレイアウトの仕組みがあります。独自のレイアウトを「思いつきで」組んでいるコンポーネントはほとんどありません。すべてが同じ3つの CSS ルールに従っているからです。

この記事では、次の Level 1 の記事で React に進む前に、これらのルールを純粋な HTML/CSS の視点から読み解きます。

**この記事で学べること：**

- Flexbox と Grid をどう使い分けるか
- このサイトで実際に使っているレイアウトパターン（コード付き）
- Tailwind のブレークポイントとモバイルファーストの考え方
- モバイル用とデスクトップ用にマークアップを2通り描画するのが妥当な場面

## 基本原則：レイアウトは箱の中の箱

このサイトのモダン CSS レイアウトは、2つの仕組みだけで成り立っています。

- **Flexbox**：*1行または1列*に並ぶ要素（ヘッダー、ボタン、バッジ）。
- **Grid**：行と列の*2次元*に並ぶ要素（ヒーロー、カードグリッド、統計表示）。

実践的なルールはこうです。**線状に並ぶなら flex、マトリクス状に並ぶなら grid。** デザイン自体がこのパターンに沿って作られているため、迷うケースはほとんどありません。

## Flexbox：1次元でも配置の選択肢は豊富

このサイトの「行」は、ほぼすべて flex コンテナです。最もよく登場するのはカードのヘッダーで、左にタイトル、右に「すべて見る」リンクを置いています。

```tsx
<div className="flex items-center justify-between">
  <div className="flex items-center gap-2.5"> ... </div>
  <Link className="flex items-center gap-1"> ... </Link>
</div>
```

*同じパターンを `components/SkillsCard.tsx` と `components/TimelineCard.tsx` で使っています。*

この例で押さえておきたい点は次のとおりです。

- `flex` は flex コンテナを有効にします。デフォルトの方向は `row` です。
- `items-center` は `align-items: center` に相当し、行の中でコンテンツを垂直方向の中央に揃えます。
- `justify-between` は `justify-content: space-between` に相当し、最初のアイテムは左端に、最後のアイテムは右端に寄ります。
- `gap-2.5` はアイテム間に `0.625rem` の余白を作ります。子要素ごとに `margin` を手作業で指定するよりもモダンで、間違いが起きにくい方法です。

### よく使う flex 系クラス

| クラス | CSS | このサイトでの役割 |
|---|---|---|
| `flex-1` | `flex: 1 1 0%` | 残りのスペースを埋める。ヒーローのテキスト列で使用 |
| `min-w-0` | `min-width: 0` | flex アイテムがコンテンツの幅より小さく縮むことを許可する |
| `shrink-0` | `flex-shrink: 0` | アイテムが縮むのを防ぐ。アバターやアイコンで使用 |
| `truncate` | `overflow: hidden; text-overflow: ellipsis; white-space: nowrap` | 長すぎるスキル名をきれいに省略する |

### 定番の落とし穴：`min-w-0`

`min-w-0` は特に注意が必要です。flex アイテムはデフォルトで `min-width: auto` を持つため、コンテンツより小さく縮もうとしません。その結果、長い名前がひとつあるだけで行全体が崩れることがあります。

flex アイテムの中で `truncate` や `whitespace-nowrap` を使う場合は、`min-w-0` を追加しましょう。これは flex レイアウトで最もよく起こるバグです。

## Grid：列がはっきりした2次元レイアウト

行*と*列があり、比率を明確に決めたいレイアウトには grid を使います。このサイトでは4つのパターンを使っています。

### 1. 分数指定の列を持つヒーロー

```tsx
<section className="relative flex items-center gap-5
  md:grid md:grid-cols-[1.15fr_0.85fr] md:items-center md:gap-12">
```

*`components/home/HomeContent.tsx` にあり、フォールバックは `app/(main)/page.tsx` にあります。*

- `md:grid-cols-[1.15fr_0.85fr]` は Tailwind の任意値（arbitrary value）で、`grid-template-columns: 1.15fr 0.85fr` に変換されます。テキスト列が幅の約58%、写真の列が約42%を占めます。
- `fr` は残りスペースに対する割合を表す単位です。コンテナのサイズに応じて伸縮するため、`px` より柔軟です。
- パターンに注目してください。同じ要素がモバイルでは `flex`、`md` 以上では `grid` になります。マークアップは1つ、レイアウトは2つです。

### 2. 列数を固定した統計表示とバッジ

```tsx
{/* ホームの統計表示 */}
<div className="grid grid-cols-3 gap-3 md:gap-4">

{/* スキルバッジ */}
<div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:gap-3">
```

- `grid-cols-3` は常に3列になります。あふれたアイテムは自動的に次の行へ流れます。
- `grid-cols-2 sm:grid-cols-4` は、スマホでは2列、`sm`（640px）以上では4列という意味です。これがレスポンシブグリッドの核心です。万能な数値ひとつに頼るのではなく、ブレークポイントごとに列数を宣言します。

### 3. レスポンシブな記事一覧

```tsx
<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
```

*`app/(main)/articles/page.tsx` にあります。*

ひとつのグリッドで、スマホは1列、タブレットは2列、デスクトップは3列という3つの画面サイズに対応します。JavaScript は1行も必要ありません。

### 4. プロジェクトカード：切り替わる flex の方向

```tsx
<div className="flex flex-col gap-5 ... sm:flex-row sm:items-center ...">
```

*`components/projects/ProjectsContent.tsx` にあります。*

ここで切り替わるのは `flex` から `grid` ではなく、flex の**方向**です。プロジェクトカードはスマホでは縦に積まれ（`flex-col`）、`sm` 以上では横並び（`flex-row`）になって、左にサムネイル、右にコンテンツが配置されます。

同じページのカテゴリフィルターの列では、別のパターンを使っています。

```tsx
<div className="flex items-center gap-3 overflow-x-auto pb-2 ...">
  <button className="... shrink-0 ..."> ... </button>
</div>
```

フィルターチップは折り返しません。`overflow-x-auto` で横スクロールできるようにし、各チップの `shrink-0` でスペースが足りなくなってもボタンが縮まないようにしています。これはブレークポイントを一切使わないレスポンシブ対応です。あふれるのを許して、スクロールできる余地を用意します。

## おまけ：grid ではなく `columns` で作るメイソンリー

```tsx
<section className="gap-4 md:columns-2 md:gap-6">
  <BlurFade className="mb-4 break-inside-avoid md:mb-6">
```

ホームのカードセクション（職歴、学歴、自己紹介、スキル）は、grid ではなく **CSS マルチカラム**を使っています。カードの高さが揃っていないため、このような場合はメイソンリーのほうが自然に見えるからです。`break-inside-avoid` は、列をまたぐときにカードが途中で分断されるのを防ぎます。

## レスポンシブデザイン：ブレークポイントを使ったモバイルファースト

このサイトは徹底してモバイルファーストです。まず小さな画面向けに基本レイアウトを書き、大きなブレークポイントで拡張していきます。

### 使用している Tailwind のブレークポイント

| プレフィックス | 最小幅 | 想定する画面 |
|---|---|---|
| `sm:` | 640px | 横向きのスマホ／小型タブレット |
| `md:` | 768px | タブレット／小型ノートPC（**最もよく使う**） |
| `lg:` | 1024px | デスクトップ |

`md:` が多用されるのは、サイトのコンテナ自体がこの幅で切り替わるためです。

```tsx
<div className="mx-auto min-h-dvh max-w-md px-5 ... md:max-w-6xl md:px-8 ...">
```

*`app/(main)/layout.tsx` にあります。*

コンテンツの最大幅は、モバイルでは `28rem`（大型スマホ相当）、`md` 以上では `72rem` に広がります。すべてのページがこの枠組みを引き継ぐので、一貫した余白が自動的に手に入ります。

### 二重描画：`md:hidden` と `hidden md:flex`

モバイルとデスクトップで構造が大きく異なる部分については、このサイトは*意図的に*マークアップを2通り描画しています。構造の違いを CSS で無理に取り繕わないためです。

```tsx
{/* 統計表示：モバイル用とデスクトップ用のレイアウト */}
<div className="md:hidden"> ... アイコン + 短い値 ... </div>
<div className="hidden items-center gap-4 md:flex"> ... 大きいアイコン + 完全な値 ... </div>
```

*`components/home/HomeContent.tsx` にあります。*

この方法にはトレードオフがあります。

- **短所：** DOM に2つのバージョンが含まれるため、HTML が大きくなります。また、state やロジックが重複しないように管理する必要があります。ここでは値を `stats` 配列で一度だけ計算し、見た目の部分だけを二重にしています。
- **長所：** それぞれのバージョンを個別に最適化できます。たとえばモバイルの統計ラベルは、スペースが狭いため意図的に短いバージョン（`experienceShort`）を使っています。

### `next/image` の `sizes` 属性

```tsx
<Image src={profile.avatarUrl} fill
  sizes="(max-width: 768px) 112px, 320px" preload />
```

ヒーローのアバターは、各ビューポートで画像が*どの幅で*描画されるかをブラウザに伝えます。ブラウザは srcset から最適な画像を選ぶので、スマホでの通信量を節約できます。レイアウトは箱の幅を知っていて、`sizes` がその要件を画像アセットに伝えるわけです。

### 実際のレイアウトを反映したスケルトン

`app/(main)/page.tsx` の `HomeFallback` は、`flex` のヒーロー、`grid-cols-3` の統計表示、`md:columns-2` のカードという、まったく同じページの骨組みを `Skeleton` コンポーネントで再現しています。

目的は、データの読み込み中もレイアウトの形を保ち、実際のコンテンツが届いたときに表示が「ガタつく」のを防ぐことです。本来のグリッドと似ていないスケルトンは体感パフォーマンスを損ないますが、この問題は見落とされがちです。

## まとめ：このリポジトリでの使い分け一覧

| 用途 | 仕組み | 使用例 |
|---|---|---|
| カードヘッダー（タイトル + 操作） | flex + `justify-between` | `SkillsCard`、`TimelineCard` |
| SNSリンク／ボタンの行 | flex + `gap-*` | `HomeContent` |
| ヒーローのテキスト列 | flex、`md` 以上は分数指定の grid | `HomeContent`、`HomeFallback` |
| 3列の統計表示 | `grid-cols-3` | `HomeContent` |
| レスポンシブなスキルバッジ | `grid-cols-2 sm:grid-cols-4` | `SkillsCard` |
| 記事グリッド | `grid-cols-1 sm:2 lg:3` | `articles/page.tsx` |
| プロジェクトカード（縦から横へ） | `flex-col sm:flex-row` | `ProjectsContent.tsx` |
| 横スクロールするフィルターチップ | `overflow-x-auto` + `shrink-0` | `ProjectsContent.tsx` |
| メイソンリーのカードセクション | `columns-2` + `break-inside-avoid` | `HomeContent` |
| ページコンテナ | `max-w-md md:max-w-6xl` | `app/(main)/layout.tsx` |
| デバイスごとに内容がまったく異なる部分 | 二重描画 `md:hidden` / `hidden md:flex` | ホームの統計と CTA |

## ここで避けているよくある間違い

- **子要素間の余白に `margin` を使うこと。** このサイトは一貫して `gap-*` を使っているため、マージンの相殺や不揃いな間隔の問題が起こりません。
- **flex アイテムに固定幅を指定すること。** 長いテキストは JavaScript で切り詰めるのではなく、`min-w-0` + `truncate` で対処します。
- **`!important` のようなハックで、1つのマークアップに2つのレイアウトを無理やり持たせること。** `flex` から `grid` への切り替えは `md:` バリアントで行うため、クラス文字列が唯一の情報源であり続けます。
- **grid を2次元版の flex だと考えること。** grid には行をまたいで揃えられる*トラック*（列とライン）がありますが、flex にはその概念がありません。メイソンリーに grid ではなく `columns` を選んでいるのも、そのためです。

## おわりに

このサイトのレイアウトの基礎は、一文にまとめられます。**行には flex、マトリクスには grid、`sm`/`md`/`lg` のブレークポイントで段階的に拡張し、常にモバイルから始める。**

レイアウト用のフレームワークも、配置のための独自 CSS もありません。公開ページから管理画面のグリッドまで、サイト全体が Tailwind のユーティリティと上記の3つのパターンだけで成り立っています。

これを理解することは、React の基礎に進むための前提条件です。`components/` にあるすべてのコンポーネントは、結局のところ、こうした箱の構造を返す関数にすぎないからです。

**次回予告：** 次の Level 1 の記事では React の基礎に入り、これらの箱を再利用可能なコンポーネントとしてまとめる方法を見ていきます。