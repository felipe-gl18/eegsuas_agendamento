import { useCallback, useEffect, useState } from "react";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";

import {
  UsersRound,
  Search,
  ShieldCheck,
  UserRound,
  Mail,
  BriefcaseBusiness,
  AlertCircle,
} from "lucide-react";

import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Skeleton } from "../../components/ui/skeleton";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

import { DataPagination } from "../../components/shared/DataPagination";
import type { UnityMember } from "../../contexts/unities/types";
import { useUnity } from "../../contexts/unities/useUnity";

const PAGE_SIZE = 10;

interface UnityMembersProps {
  unityId: string;
}

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrador",
  USER: "Membro",
};

const ROLE_STYLES: Record<string, string> = {
  ADMIN: "bg-purple-50 text-purple-700",
  USER: "bg-blue-50 text-blue-700",
};

export default function UnityMembers({ unityId }: UnityMembersProps) {
  const { members, membersMeta, isLoadingMembers, error, fetchMembers } =
    useUnity();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // ------------------------------------------------------------------------
  // Fetch members
  // ------------------------------------------------------------------------

  const loadMembers = useCallback(() => {
    return fetchMembers(unityId, {
      page,
      limit: PAGE_SIZE,
      search: search.trim(),
    });
  }, [fetchMembers, unityId, page, search]);

  useEffect(() => {
    loadMembers().catch(() => {
      // Erro já tratado pelo contexto.
    });
  }, [loadMembers]);

  // ------------------------------------------------------------------------
  // Search
  // ------------------------------------------------------------------------

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  // ------------------------------------------------------------------------
  // Retry
  // ------------------------------------------------------------------------

  const handleRetry = () => {
    loadMembers().catch(() => {});
  };

  // ------------------------------------------------------------------------
  // Table columns
  // ------------------------------------------------------------------------

  const columns: ColumnDef<UnityMember>[] = [
    {
      accessorKey: "name",
      header: "Membro",
      cell: ({ row }) => {
        const member = row.original;

        return (
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#514949]/10">
              <UserRound className="size-5 text-[#514949]" />
            </div>

            <div className="min-w-0">
              <p className="truncate font-medium text-[#514949]">
                {member.name}
              </p>

              <p className="truncate text-xs text-muted-foreground">
                {member.email}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "role",
      header: "Papel",
      cell: ({ row }) => {
        const role = row.original.role;

        return (
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
              ROLE_STYLES[role] ?? "bg-muted text-muted-foreground"
            }`}
          >
            {ROLE_LABELS[role] ?? role}
          </span>
        );
      },
    },
    {
      accessorFn: (row) => row.occupation.name,
      id: "occupation",
      header: "Ocupação",
      cell: ({ row }) => (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <BriefcaseBusiness className="size-4 shrink-0" />

          <span className="truncate">{row.original.occupation.name}</span>
        </div>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Data de vínculo",
      cell: ({ row }) => {
        const date = new Date(row.original.createdAt);

        return (
          <span className="whitespace-nowrap text-sm text-muted-foreground">
            {new Intl.DateTimeFormat("pt-BR").format(date)}
          </span>
        );
      },
    },
  ];

  // ------------------------------------------------------------------------
  // Table
  // ------------------------------------------------------------------------

  const table = useReactTable({
    data: members,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: membersMeta?.totalPages ?? 0,
  });

  // ------------------------------------------------------------------------
  // Loading
  // ------------------------------------------------------------------------

  if (isLoadingMembers && members.length === 0) {
    return (
      <div className="space-y-4 rounded-xl border bg-card p-5">
        <Skeleton className="h-10 w-full max-w-sm" />

        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex items-center gap-4 border-b py-3">
            <Skeleton className="size-10 rounded-full" />

            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-1/4" />
            </div>

            <Skeleton className="h-6 w-20" />
          </div>
        ))}
      </div>
    );
  }

  // ------------------------------------------------------------------------
  // Error
  // ------------------------------------------------------------------------

  if (error && !isLoadingMembers) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-destructive/30 bg-destructive/5 px-6 py-12 text-center">
        <AlertCircle className="mb-4 size-9 text-destructive" />

        <h3 className="font-semibold text-[#514949]">
          Não foi possível carregar os membros
        </h3>

        <p className="mt-2 text-sm text-destructive">{error}</p>

        <Button variant="outline" className="mt-4" onClick={handleRetry}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  // ------------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------------

  return (
    <div className="space-y-4">
      {/* Search and count */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            value={search}
            onChange={(event) => handleSearch(event.target.value)}
            placeholder="Pesquisar membros..."
            className="pl-9"
          />
        </div>

        <p className="text-sm text-muted-foreground">
          {membersMeta?.total ?? 0}{" "}
          {(membersMeta?.total ?? 0) === 1
            ? "membro encontrado"
            : "membros encontrados"}
        </p>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {isLoadingMembers ? (
              Array.from({ length: 3 }).map((_, index) => (
                <TableRow key={index}>
                  {columns.map((_, columnIndex) => (
                    <TableCell key={columnIndex}>
                      <Skeleton className="h-8 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-40 text-center"
                >
                  <div className="flex flex-col items-center justify-center">
                    <UsersRound className="mb-3 size-8 text-[#514949]/50" />

                    <p className="font-medium text-[#514949]">
                      {search.trim()
                        ? "Nenhum membro encontrado"
                        : "Nenhum membro vinculado"}
                    </p>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {search.trim()
                        ? "Tente utilizar outro termo de pesquisa."
                        : "Os membros vinculados à unidade aparecerão aqui."}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {!isLoadingMembers && membersMeta && membersMeta.totalPages > 1 && (
        <DataPagination
          currentPage={membersMeta.page}
          totalPages={membersMeta.totalPages}
          totalItems={membersMeta.total}
          pageSize={membersMeta.limit}
          onPageChange={setPage}
          showSummary
        />
      )}
    </div>
  );
}
