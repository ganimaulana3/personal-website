<!--
  記事メタデータ（管理画面で入力し、本文には貼り付けないこと）:
  Slug       : modern-javascript-modules-async-array-methods
  Title      : モダンJavaScript：ES Modules・async/await・配列メソッド
  Excerpt    : このサイトのほぼすべてのコードで使っている3つの JavaScript スキル。import/export のモジュールシステム、データ取得の async/await、データを加工する配列メソッドチェーンを解説します。
  Category   : tutorial
  Tags       : roadmap, level-1, javascript, es-modules, async-await, array-methods, frontend
  Related    : flexbox-grid-responsive-design（Level 1 の前回の記事）
  SEO title  : モダンJavaScript：ES Modules・async/await・配列メソッド
  SEO desc   : 実際のコードで ES Modules、async/await、配列メソッドを学びます。@/ エイリアスを使った import、サーバーコンポーネントの Promise.all、filter-map-sort のチェーンを解説します。
-->

前回の記事では CSS を扱いました。今回は、それ以外のすべてを動かしている言語、JavaScript に入ります。

うれしいことに、JavaScript を一から網羅的に学ぶ必要はありません。必要なものはほぼすべてこのリポジトリにあるので、Level 1 の3つのトピック（ES Modules、async/await、配列メソッド）を、実際に使われているコードで読み解いていきます。

**この記事で学べること：**

- `import`/`export` と `@/` パスエイリアスの仕組み
- `async`/`await` を使う場面と、`Promise.all` が重要な理由
- このコードベースで主流の配列メソッドのパターン

## ES Modules：すべてのファイルはモジュール

このプロジェクトには、「普通のスクリプト」として実行される `.ts` や `.tsx` ファイルはひとつもありません。すべてが **ES モジュール**、つまり上部に `import`、その下に `export` を持つファイルです。押さえるべき点は3つあります。

### 1. `import` と `export` はファイル間の契約

```ts
import { prisma } from "@/lib/prisma";
import { normalizeArticleCategory, type ArticleStatus } from "@/lib/articles";

export async function getPublishedArticles(): Promise<ArticleSummary[]> { ... }
```

*`lib/articles-server.ts` より。*

- `import { x }` は名前付きバインディングを読み込み、`export function` はそれを公開します。
- `export default` は1ファイルにつき1つだけです。ページコンポーネントや UI コンポーネントで使います（例：`export default function Home()`）。
- `import type`（または上の例のようなインラインの `type`）は、型としてのみ使う import であることを示します。コンパイル時に削除されるため、バンドルサイズはまったく増えません。

### 2. `@/` エイリアスで長い相対パスを置き換える

```jsonc
// tsconfig.json
"paths": { "@/*": ["./*"] }
```

そのため、`../../../components/...` ではなく、いつも `import X from "@/components/..."` という形を目にします。このエイリアスは、`app/` や `components/` 内のファイルを含め、プロジェクト全体で有効です。

### 3. コード分割のための動的 `import()`

```tsx
const ResumeSheet = dynamic(() => import("@/components/home/ResumeSheet"), {
  ssr: false,
});
```

*`components/home/HomeContent.tsx` にあります。*

`import()` を（ファイル上部の静的な文ではなく）関数として呼び出すと、バンドラーは `ResumeSheet` を別のチャンクに分割します。そのチャンクは必要になったときに初めてダウンロードされます。履歴書のシートはめったに開かれないので、初期バンドルに含める必要はありません。

`ssr: false` にも注目してください。このコンポーネントはブラウザの API を必要とするため、サーバーで描画してはいけません。

> **補足：** ファイルの1行目にある `"use client"` ディレクティブは、そのファイル（とその import 先）がサーバーではなくブラウザで実行されることを示します。このトピックは Level 2 の記事で扱います。

## async/await：ブロックせずに待つ

JavaScript はシングルスレッドです。ページ全体を固まらせることなく、データベースの応答を同期的に「待つ」ことはできません。`async`/`await` を使うと、非同期のコードを同期コードのように読める形で書けます。

### 非同期のサーバーコンポーネント

```tsx
async function HomeLoader() {
  const [profile, timelineItems, skills, projectCount, currentYear] =
    await Promise.all([
      getProfile(),
      getTimelineItems(),
      getSkills(),
      getPublishedProjectCount(),
      getCurrentYear(),
    ]);
  ...
}
```

*`app/(main)/page.tsx` より。*

この短いコードには、3つの学びがあります。

- `async function` の中では `await` が使えます。この関数はサーバーで実行され、データが届いてから JSX を返します。
- `Promise.all([...])` は5つのクエリを順番ではなく**並列**に実行します。`await` を1つずつ書くと、待ち時間は全クエリの*合計*になります。`Promise.all` なら、最も遅いクエリの時間だけで済みます。
- 結果は一度だけ `await` して共有するので、不要な入れ子の取得は発生しません。

同じパターンは `lib/skills-server.ts` にもあり、3つの Prisma クエリを1つの `Promise.all` にまとめています。

### サーバーアクション：クライアントから呼び出す async 関数

```ts
export async function saveProjectAction(
  payload: ProjectFormPayload
): Promise<SaveProjectResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Sesi Anda telah berakhir..." };
  }
  ...
}
```

*`app/admin/(dashboard)/projects/actions.ts` より。*

このパターンに注目してください。サーバーアクションはエラーを投げるのではなく、**結果オブジェクトを返します**。`{ ok: false, error }` という形にすることで、クライアント側のフォームでの処理が統一されます。`result.ok` を確認し、失敗していれば `result.error` を表示するだけです。

内部では、`await` がセッションの確認とデータベースのクエリを待ちます。クライアント側からの呼び出しは `await saveProjectAction(payload)` とシンプルなままです。

### 非同期のフレームワーク API に対する `await`

```ts
export async function getRequestLocale(): Promise<Locale> {
  const store = await cookies();   // cookies() は非同期 API
  ...
}
```

*`lib/i18n/server.ts` より。*

モダンな Next.js では、`cookies()` のようなフレームワークの API も非同期です。この記事に出てくる `await` は、すべて同じことに行き着きます。即座には答えが返らない I/O（データベース、ファイルシステム、リクエスト）です。

## 配列メソッド：イミュータブルな変換チェーン

このコードベースには、従来型の `for` ループはほとんどありません。データは**メソッドチェーン**で加工し、各メソッドは元の配列を変更せずに新しい配列を返します。

### 代表例：タイムラインのプレビュー

```ts
return (items ?? [])
  .filter((i) => i.type === type)      // この type 以外を除外する
  .slice(0, limit)                      // 先頭の N 件を取り出す
  .map((item) => ({                     // 各アイテムの形を変える
    year: item.year,
    title: resolveTimelineText(item, locale, "title") ?? "",
    subtitle: resolveTimelineText(item, locale, "subtitle") ?? "",
  }));
```

*`lib/timeline.ts` より。*

チェーンは左から右へ、`filter`、`slice`、`map` の順に読みます。この順序はほとんどの場合に正解です。まず絞り込み、件数を制限してから、形を変えます。順序を逆にする（`filter` の前に `map` する）と、結局は捨てるアイテムまで処理することになります。

### そのほかによく登場するメソッド

| メソッド | リポジトリ内の例 | 役割 |
|---|---|---|
| `find` | `translations.find((t) => t.locale === locale)` | 条件に一致する最初のアイテムを取得する。変換ではなく検索用 |
| `filter` + `findIndex` | `saveProjectAction` のタグの重複排除 | `tags.filter((t, i) => tags.findIndex(...) === i)` は、最初に現れるインデックスと比較して重複を取り除く |
| `sort` | `lib/skills.ts` の `[...items].sort(...)` | 必ず先にコピーする。`sort` は元の配列を書き換えるが、`[...items]` を使えば元データはそのまま残る |
| `map` から `new Map` | `lib/timeline.ts` の `new Map(categories.map((c) => [c.slug, c]))` | 配列を O(1) で引ける形に変換する。`find` を繰り返さずに slug でカテゴリを検索できる |
| `flatMap` + `Set` | `lib/skills-server.ts` の `new Set(groups.flatMap((g) => g.items.map((i) => i.id)))` | 入れ子の配列を平坦化してから重複を取り除く。1行で入れ子ループの代わりになる |
| `reduce` | `lib/tiktok/client.ts` の `views.reduce((sum, v) => sum + v, 0)` | 値を累積する。インサイト統計の再生回数の合計に使用 |

### おまけ：`?.` と `||` による多段フォールバック

```ts
const title =
  preferred?.title?.trim() ||
  idRow?.title?.trim() ||
  article.title ||
  enRow?.title?.trim() || "";
```

*`lib/articles.ts` の `resolveArticleLocale` より。*

これは配列メソッドではありませんが、同じくらいよく登場するパターンです。オプショナルチェーン（`?.`）と `||` 演算子でフォールバックの連鎖を作ります。指定されたロケール、次に `id`、次に記事のデフォルト、次に `en`、最後に空文字列の順に試します。

このパターンは、ロケールの解決、データベースの任意項目、空かもしれないフィールドなど、至るところで使われています。

## おわりに

この3つのトピックは、実はひとつの物語です。

- **モジュール**は、何をどこから import できるかを決めます。
- **async/await** は、データがいつ届くかを決めます。
- **配列メソッド**は、描画の前にそのデータをどんな形にするかを決めます。

**次回予告：** 次の記事では React の基礎、つまり `useState`、`useEffect`、そしてこの3つのスキルがコンポーネントの中でどう使われるかを見ていきます。