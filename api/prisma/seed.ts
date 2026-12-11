import { LibrarySpace, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const genreNames = ["Fantasy", "Mystery", "Science Fiction", "Historical Fiction"];
const spaces = [
  { code: LibrarySpace.QUIET_ROOM, name: "Quiet study room" },
  { code: LibrarySpace.GROUP_ROOM, name: "Group study room" },
  { code: LibrarySpace.STUDY_DESK, name: "Individual study desk" },
];

const books = [
  { title: "The Hobbit", author: "J. R. R. Tolkien", publicationYear: 1937, genre: "Fantasy" },
  { title: "A Wizard of Earthsea", author: "Ursula K. Le Guin", publicationYear: 1968, genre: "Fantasy" },
  { title: "The Last Unicorn", author: "Peter S. Beagle", publicationYear: 1968, genre: "Fantasy" },
  { title: "The Once and Future King", author: "T. H. White", publicationYear: 1958, genre: "Fantasy" },
  { title: "The Hound of the Baskervilles", author: "Arthur Conan Doyle", publicationYear: 1902, genre: "Mystery" },
  { title: "The Moonstone", author: "Wilkie Collins", publicationYear: 1868, genre: "Mystery" },
  { title: "The Big Sleep", author: "Raymond Chandler", publicationYear: 1939, genre: "Mystery" },
  { title: "Murder on the Orient Express", author: "Agatha Christie", publicationYear: 1934, genre: "Mystery" },
  { title: "Frankenstein", author: "Mary Shelley", publicationYear: 1818, genre: "Science Fiction" },
  { title: "The Time Machine", author: "H. G. Wells", publicationYear: 1895, genre: "Science Fiction" },
  { title: "Twenty Thousand Leagues Under the Sea", author: "Jules Verne", publicationYear: 1870, genre: "Science Fiction" },
  { title: "The War of the Worlds", author: "H. G. Wells", publicationYear: 1898, genre: "Science Fiction" },
  { title: "A Tale of Two Cities", author: "Charles Dickens", publicationYear: 1859, genre: "Historical Fiction" },
  { title: "The Three Musketeers", author: "Alexandre Dumas", publicationYear: 1844, genre: "Historical Fiction" },
  { title: "The Scarlet Pimpernel", author: "Baroness Orczy", publicationYear: 1905, genre: "Historical Fiction" },
  { title: "The Name of the Rose", author: "Umberto Eco", publicationYear: 1980, genre: "Historical Fiction" },
];

function makeIsbn(sequence: number): string {
  const body = `978000000${String(sequence).padStart(3, "0")}`;
  const weightedSum = [...body].reduce(
    (sum, digit, index) => sum + Number(digit) * (index % 2 === 0 ? 1 : 3),
    0,
  );
  return `${body}${(10 - (weightedSum % 10)) % 10}`;
}

async function main(): Promise<void> {
  await Promise.all(
    spaces.map(({ code, name }) =>
      prisma.space.upsert({
        where: { code },
        update: { name },
        create: { code, name },
      }),
    ),
  );

  const genres = await Promise.all(
    genreNames.map((name) =>
      prisma.genre.upsert({
        where: { name },
        update: {},
        create: { name },
      }),
    ),
  );
  const genreIds = new Map(genres.map(({ name, id }) => [name, id]));

  for (const [index, book] of books.entries()) {
    const genreId = genreIds.get(book.genre);
    if (!genreId) {
      throw new Error(`Seed data references an unknown genre: ${book.genre}`);
    }

    await prisma.book.upsert({
      where: {
        title_author: { title: book.title, author: book.author },
      },
      update: {
        isbn: makeIsbn(index + 1),
        totalCopies: 3,
        publicationYear: book.publicationYear,
        genreId,
      },
      create: {
        title: book.title,
        author: book.author,
        isbn: makeIsbn(index + 1),
        totalCopies: 3,
        publicationYear: book.publicationYear,
        genreId,
      },
    });
  }
}

main()
  .catch((error: unknown) => {
    console.error("Failed to seed the database:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
