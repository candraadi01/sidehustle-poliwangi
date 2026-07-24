export const POLIWANGI_PROGRAM_STUDY_GROUPS = [
  {
    faculty: "Jurusan Bisnis dan Informatika",
    programs: [
      { value: "Teknologi Rekayasa Perangkat Lunak", label: "D4 — Teknologi Rekayasa Perangkat Lunak" },
      { value: "Teknologi Rekayasa Komputer", label: "D4 — Teknologi Rekayasa Komputer" },
      { value: "Bisnis Digital", label: "D4 — Bisnis Digital" },
    ],
  },
  {
    faculty: "Jurusan Teknik Sipil",
    programs: [
      { value: "Teknik Sipil", label: "D3 — Teknik Sipil" },
      {
        value: "Teknologi Rekayasa Konstruksi Jalan dan Jembatan",
        label: "D4 — Teknologi Rekayasa Konstruksi Jalan dan Jembatan",
      },
      {
        value: "Teknologi Rekayasa Konstruksi Bangunan Gedung",
        label: "D4 — Teknologi Rekayasa Konstruksi Bangunan Gedung",
      },
      { value: "Manajemen Konstruksi", label: "D4 — Manajemen Konstruksi" },
    ],
  },
  {
    faculty: "Jurusan Teknik Mesin",
    programs: [
      { value: "Teknologi Rekayasa Manufaktur", label: "D4 — Teknologi Rekayasa Manufaktur" },
      { value: "Teknik Manufaktur Kapal", label: "D4 — Teknik Manufaktur Kapal" },
      { value: "Teknologi Rekayasa Otomotif", label: "D4 — Teknologi Rekayasa Otomotif" },
    ],
  },
  {
    faculty: "Jurusan Pariwisata",
    programs: [
      { value: "Manajemen Bisnis Pariwisata", label: "D4 — Manajemen Bisnis Pariwisata" },
      { value: "Destinasi Pariwisata", label: "D4 — Destinasi Pariwisata" },
      { value: "Pengelolaan Perhotelan", label: "D4 — Pengelolaan Perhotelan" },
    ],
  },
  {
    faculty: "Jurusan Pertanian",
    programs: [
      { value: "Agribisnis", label: "D4 — Agribisnis" },
      {
        value: "Teknologi Pengolahan Hasil Ternak",
        label: "D4 — Teknologi Pengolahan Hasil Ternak",
      },
      {
        value: "Pengembangan Produk Agroindustri",
        label: "D4 — Pengembangan Produk Agroindustri",
      },
      {
        value: "Teknologi Budi Daya Perikanan / Teknologi Akuakultur",
        label: "D4 — Teknologi Budi Daya Perikanan / Teknologi Akuakultur",
      },
      {
        value: "Teknologi Produksi Tanaman Pangan",
        label: "D4 — Teknologi Produksi Tanaman Pangan",
      },
      { value: "Teknologi Produksi Ternak", label: "D4 — Teknologi Produksi Ternak" },
    ],
  },
] as const;

export const POLIWANGI_PROGRAM_STUDIES = POLIWANGI_PROGRAM_STUDY_GROUPS.flatMap(
  (group) => group.programs.map((program) => program.value),
);

export type PoliwangiProgramStudy = (typeof POLIWANGI_PROGRAM_STUDIES)[number];

export function isPoliwangiProgramStudy(value: string): value is PoliwangiProgramStudy {
  return (POLIWANGI_PROGRAM_STUDIES as readonly string[]).includes(value);
}
