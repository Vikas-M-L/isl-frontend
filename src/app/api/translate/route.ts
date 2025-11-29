import { NextRequest, NextResponse } from 'next/server';

// Mock sign data - replace with actual database queries
const mockSigns = {
  alphabets: Array.from({ length: 26 }, (_, i) => ({
    name: String.fromCharCode(65 + i),
    imagePath: `/signs/alphabet/${String.fromCharCode(65 + i).toLowerCase()}.png`
  })),
  words: [
    { name: 'Hello', imagePath: '/signs/words/hello.png' },
    { name: 'Thank', imagePath: '/signs/words/thank.png' },
    { name: 'You', imagePath: '/signs/words/you.png' },
    { name: 'Sorry', imagePath: '/signs/words/sorry.png' },
    { name: 'Please', imagePath: '/signs/words/please.png' },
    { name: 'Yes', imagePath: '/signs/words/yes.png' },
    { name: 'No', imagePath: '/signs/words/no.png' },
    { name: 'Help', imagePath: '/signs/words/help.png' },
  ]
};

export async function POST(req: NextRequest) {
  try {
    const { text, mode } = await req.json();

    if (!text || !mode) {
      return NextResponse.json(
        { error: 'Missing required fields: text and mode' },
        { status: 400 }
      );
    }

    let signs: any[] = [];

    if (mode === 'alphabet') {
      // Split text into individual letters
      const letters = text
        .toUpperCase()
        .split('')
        .filter((char: string) => /[A-Z]/.test(char));

      signs = letters.map((letter: string) => {
        const sign = mockSigns.alphabets.find(s => s.name === letter);
        return sign || { name: letter, imagePath: '/signs/placeholder.png' };
      });
    } else if (mode === 'words') {
      // Split into words
      const words = text
        .split(' ')
        .filter((word: string) => word.length > 0)
        .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());

      signs = words.map((word: string) => {
        const sign = mockSigns.words.find(
          s => s.name.toLowerCase() === word.toLowerCase()
        );
        return sign || { name: word, imagePath: '/signs/placeholder.png' };
      });
    }

    return NextResponse.json({ signs });
  } catch (error) {
    console.error('Translation error:', error);
    return NextResponse.json(
      { error: 'Translation failed' },
      { status: 500 }
    );
  }
}
