import Link from "next/link";
import { connection } from "next/server";
import { Plus, Pencil } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DeleteProjectButton } from "@/components/admin/projects/DeleteProjectButton";

async function ProjectsLoader() {
  await connection();

  const projects = await prisma.project.findMany({
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    include: { _count: { select: { images: true, tags: true, features: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          <p className="text-sm text-muted-foreground">
            Kelola project portfolio — konten, media, tags, dan highlights.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/projects/new">
            <Plus className="size-4" />
            New Project
          </Link>
        </Button>
      </div>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-sm text-muted-foreground">
              Belum ada project. Buat project pertama Anda.
            </p>
            <Button asChild className="mt-4">
              <Link href="/admin/projects/new">
                <Plus className="size-4" />
                New Project
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {projects.map((p) => (
            <Card key={p.id} size="sm">
              <CardContent className="flex items-center gap-4">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-muted">
                  {p.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.thumbnail}
                      alt={p.title}
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-[10px] text-muted-foreground">
                      No img
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/projects/${p.id}`}
                      className="truncate font-medium hover:underline"
                    >
                      {p.title}
                    </Link>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        p.isPublished
                          ? "bg-emerald-500/10 text-emerald-600"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {p.isPublished ? "Published" : "Draft"}
                    </span>
                    {p.featured && (
                      <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-600">
                        Featured
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    /projects/{p.slug} · {p.category} · {p._count.images} media ·{" "}
                    {p._count.tags} tags · {p._count.features} points
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button variant="ghost" size="icon-sm" asChild>
                    <Link href={`/admin/projects/${p.id}`} aria-label={`Edit ${p.title}`}>
                      <Pencil className="size-4" />
                    </Link>
                  </Button>
                  <DeleteProjectButton id={p.id} title={p.title} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProjectsPage() {
  return <ProjectsLoader />;
}
