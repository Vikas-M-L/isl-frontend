import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { promises as fs } from 'fs';

export const runtime = 'nodejs';

type Category = 'alphabets' | 'numbers' | 'words';

// Mock sign data - replace with actual database queries
const mockSignsDatabase = {
  alphabets: Array.from({ length: 26 }, (_, i) => ({
    id: `alpha-${i}`,
    name: String.fromCharCode(65 + i),
    category: 'alphabets',
    imagePath: `/signs/alphabet/${String.fromCharCode(65 + i).toLowerCase()}.png`,
    description: `ISL fingerspelling sign for letter ${String.fromCharCode(65 + i)}`
  })),
  numbers: Array.from({ length: 10 }, (_, i) => ({
    id: `num-${i}`,
    name: i.toString(),
    category: 'numbers',
    imagePath: `/signs/numbers/${i}.png`,
    description: `ISL number sign for ${i}`
  })),
  words: [
    { id: 'w-1', name: 'Hello', category: 'words', imagePath: '/signs/words/hello.jpg', description: 'A greeting sign' },
    { id: 'w-2', name: 'Thank You', category: 'words', imagePath: '/signs/words/thank_you.jpg', description: 'Express gratitude' },
    { id: 'w-3', name: 'Sorry', category: 'words', imagePath: '/signs/words/sorry.jpg', description: 'Apologize' },
    { id: 'w-4', name: 'Please', category: 'words', imagePath: '/signs/words/please.jpg', description: 'Polite request' },
    { id: 'w-5', name: 'Yes', category: 'words', imagePath: '/signs/words/yes.jpg', description: 'Affirmative' },
    { id: 'w-6', name: 'No', category: 'words', imagePath: '/signs/words/no.jpg', description: 'Negative' },
    { id: 'w-7', name: 'Help', category: 'words', imagePath: '/signs/words/help.jpg', description: 'Request assistance' },
    { id: 'w-8', name: 'Stop', category: 'words', imagePath: '/signs/words/stop.jpg', description: 'Stop or halt' },
    { id: 'w-9', name: 'Afraid', category: 'words', imagePath: '/signs/words/afraid.jpg', description: 'Feeling of fear' },
    { id: 'w-10', name: 'Agree', category: 'words', imagePath: '/signs/words/agree.jpg', description: 'To be in accord' },
    { id: 'w-11', name: 'Assistance', category: 'words', imagePath: '/signs/words/assistance.jpg', description: 'Help or support' },
    { id: 'w-12', name: 'Bad', category: 'words', imagePath: '/signs/words/bad.jpg', description: 'Not good' },
    { id: 'w-13', name: 'Become', category: 'words', imagePath: '/signs/words/become.jpg', description: 'To grow or change into' },
    { id: 'w-14', name: 'College', category: 'words', imagePath: '/signs/words/college.jpg', description: 'Educational institution' },
    { id: 'w-15', name: 'Doctor', category: 'words', imagePath: '/signs/words/doctor.jpg', description: 'Medical professional' },
    { id: 'w-16', name: 'From', category: 'words', imagePath: '/signs/words/from.jpg', description: 'Indicating origin' },
    { id: 'w-17', name: 'Pain', category: 'words', imagePath: '/signs/words/pain.jpg', description: 'Physical suffering' },
    { id: 'w-18', name: 'Pray', category: 'words', imagePath: '/signs/words/pray.jpg', description: 'Spiritual communication' },
    { id: 'w-19', name: 'Secondary', category: 'words', imagePath: '/signs/words/secondary.jpg', description: 'Second in order' },
    { id: 'w-20', name: 'Skin', category: 'words', imagePath: '/signs/words/skin.jpg', description: 'Body covering' },
    { id: 'w-21', name: 'Small', category: 'words', imagePath: '/signs/words/small.jpg', description: 'Little in size' },
    { id: 'w-22', name: 'Specific', category: 'words', imagePath: '/signs/words/specific.jpg', description: 'Particular or precise' },
    { id: 'w-23', name: 'Stand', category: 'words', imagePath: '/signs/words/stand.jpg', description: 'To be upright' },
    { id: 'w-24', name: 'Today', category: 'words', imagePath: '/signs/words/today.jpg', description: 'Current day' },
    { id: 'w-25', name: 'Warn', category: 'words', imagePath: '/signs/words/warn.jpg', description: 'To alert or caution' },
    { id: 'w-26', name: 'Which', category: 'words', imagePath: '/signs/words/which.jpg', description: 'Used to ask about choice' },
    { id: 'w-27', name: 'Work', category: 'words', imagePath: '/signs/words/work.jpg', description: 'Employment or task' },
    { id: 'w-28', name: 'You', category: 'words', imagePath: '/signs/words/you.jpg', description: 'Second person pronoun' },
  ]
};

async function safeStat(p: string) {
  try { return await fs.stat(p); } catch { return null; }
}

function toTitle(str: string) {
  return str
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

async function listWordsFromFs(publicDir: string) {
  const wordsDir = path.join(publicDir, 'signs', 'words');
  const out: any[] = [];
  const exists = await safeStat(wordsDir);
  if (!exists) return out;
  const entries = await fs.readdir(wordsDir, { withFileTypes: true });
  for (const e of entries) {
    if (e.isDirectory()) {
      const dir = path.join(wordsDir, e.name);
      const files = await fs.readdir(dir);
      const first = files.find(f => /\.(png|jpg|jpeg|webp|gif)$/i.test(f));
      if (first) {
        out.push({
          id: `word-${e.name}`,
          name: toTitle(e.name),
          category: 'words',
          imagePath: `/signs/words/${e.name}/${first}`,
          description: `ISL sign for "${toTitle(e.name)}"`
        });
      }
    } else if (e.isFile() && /\.(png|jpg|jpeg|webp|gif)$/i.test(e.name)) {
      const base = e.name.replace(/\.(png|jpg|jpeg|webp|gif)$/i, '');
      out.push({
        id: `word-${base}`,
        name: toTitle(base),
        category: 'words',
        imagePath: `/signs/words/${e.name}`,
        description: `ISL sign for "${toTitle(base)}"`
      });
    }
  }
  // sort by name
  out.sort((a, b) => a.name.localeCompare(b.name));
  return out;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = (searchParams.get('category') || 'alphabets') as Category;
    const search = searchParams.get('search') || '';

    // Get signs from the category
    let signs: any[] = [];

    if (category === 'words') {
      const publicDir = process.cwd();
      const fsWords = await listWordsFromFs(publicDir);
      signs = fsWords.length > 0 ? fsWords : (mockSignsDatabase[category] || []);
    } else {
      signs = mockSignsDatabase[category] || [];
    }

    // Filter by search query if provided
    if (search.trim()) {
      signs = signs.filter(sign =>
        sign.name.toLowerCase().includes(search.toLowerCase()) ||
        (sign.description && sign.description.toLowerCase().includes(search.toLowerCase()))
      );
    }

    // Sort alphabetically
    signs.sort((a, b) => a.name.localeCompare(b.name));

    return NextResponse.json(signs);
  } catch (error) {
    console.error('Dictionary error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch signs' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const name = (form.get('name') || '').toString().trim();
    const description = (form.get('description') || '').toString().trim();
    const files = form.getAll('photos') as File[];

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }
    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'At least one photo is required' }, { status: 400 });
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9\s-_]/g, '')
      .replace(/\s+/g, '_')
      .replace(/_+/g, '_')
      .trim();

    const publicDir = process.cwd();
    const baseDir = path.join(publicDir, 'public', 'signs', 'words');
    const targetDir = path.join(baseDir, slug);
    await fs.mkdir(targetDir, { recursive: true });

    // find current max index to append if directory already has images
    const existing = await fs.readdir(targetDir).catch(() => [] as string[]);
    let index = existing.filter(f => /\.(png|jpg|jpeg|webp|gif)$/i.test(f)).length + 1;

    let firstImageRel = '';
    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const origName = (file as any).name || `${slug}-${index}`;
      const extMatch = (origName as string).match(/\.(png|jpg|jpeg|webp|gif)$/i);
      const ext = extMatch ? extMatch[0] : (file.type && file.type.includes('png') ? '.png' : '.jpg');
      const filename = `${index}${ext.toLowerCase()}`;
      const dest = path.join(targetDir, filename);
      await fs.writeFile(dest, buffer);
      if (!firstImageRel) firstImageRel = `/signs/words/${slug}/${filename}`;
      index++;
    }

    const created = {
      id: `word-${Date.now()}`,
      name: toTitle(slug),
      category: 'words' as const,
      imagePath: firstImageRel,
      description: description || `ISL sign for "${toTitle(slug)}"`
    };

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Failed to upload photos' }, { status: 500 });
  }
}
