'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Footer from '@/components/Footer';
import BackButton from '@/components/BackButton';

type Category = 'alphabets' | 'numbers' | 'words';

interface Sign {
  id: string;
  name: string;
  category: Category;
  imagePath: string;
  description?: string;
}

export default function DictionaryPage() {
  const [category, setCategory] = useState<Category>('alphabets');
  const [searchQuery, setSearchQuery] = useState('');
  const [signs, setSigns] = useState<Sign[]>([]);
  const [loading, setLoading] = useState(false);
  const [filteredSigns, setFilteredSigns] = useState<Sign[]>([]);
  // Upload state
  const [newWord, setNewWord] = useState('');
  const [newWordDesc, setNewWordDesc] = useState('');
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState<FileList | null>(null);

  // Fetch signs when category changes
  useEffect(() => {
    fetchSigns();
  }, [category]);

  // Filter signs when search query changes
  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = signs.filter(sign =>
        sign.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredSigns(filtered);
    } else {
      setFilteredSigns(signs);
    }
  }, [searchQuery, signs]);

  const fetchSigns = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/dictionary?category=${category}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch signs');
      }

      const data = await response.json();
      setSigns(data);
      setFilteredSigns(data);
    } catch (error) {
      console.error('Error fetching signs:', error);
      // Fallback to mock data for development
      const mockSigns = generateMockSigns(category);
      setSigns(mockSigns);
      setFilteredSigns(mockSigns);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (category !== 'words') return; // only words are supported for upload
    if (!newWord.trim() || !files || files.length === 0) return;
    try {
      setUploading(true);
      const form = new FormData();
      form.append('name', newWord.trim());
      if (newWordDesc.trim()) form.append('description', newWordDesc.trim());
      Array.from(files).forEach((f) => form.append('photos', f));
      const res = await fetch('/api/dictionary', { method: 'POST', body: form });
      if (!res.ok) throw new Error('Upload failed');
      const created = await res.json();
      setNewWord('');
      setNewWordDesc('');
      setFiles(null);
      // refresh signs
      await fetchSigns();
      // optional: scroll to new item
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  // Generate mock signs for development
  const generateMockSigns = (cat: Category): Sign[] => {
    if (cat === 'alphabets') {
      return Array.from({ length: 26 }, (_, i) => ({
        id: `alpha-${i}`,
        name: String.fromCharCode(65 + i),
        category: 'alphabets' as Category,
        imagePath: `/signs/alphabet/${String.fromCharCode(65 + i).toLowerCase()}.png`,
        description: `ISL sign for letter ${String.fromCharCode(65 + i)}`
      }));
    } else if (cat === 'numbers') {
      return Array.from({ length: 10 }, (_, i) => ({
        id: `num-${i}`,
        name: i.toString(),
        category: 'numbers' as Category,
        imagePath: `/signs/numbers/${i}.png`,
        description: `ISL sign for number ${i}`
      }));
    } else {
      const commonWords = ['Hello', 'Thank You', 'Sorry', 'Please', 'Yes', 'No', 'Help', 'Stop'];
      return commonWords.map((word, i) => ({
        id: `word-${i}`,
        name: word,
        category: 'words' as Category,
        imagePath: `/signs/words/${word.toLowerCase().replace(' ', '_')}.png`,
        description: `ISL sign for "${word}"`
      }));
    }
  };

  const categoryInfo = {
    alphabets: {
      title: 'Alphabets (A-Z)',
      icon: '🔤',
      description: 'Learn ISL fingerspelling for all 26 letters'
    },
    numbers: {
      title: 'Numbers (0-9)',
      icon: '🔢',
      description: 'Master number signs from 0 to 9'
    },
    words: {
      title: 'Common Words',
      icon: '💬',
      description: 'Essential words and phrases in ISL'
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 dark:from-gray-900 dark:to-gray-800 py-12 px-4">
  <div className="mt-[3px] mb-4"><BackButton /></div>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
            📚 ISL Dictionary
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Explore and learn Indian Sign Language signs
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          {(Object.keys(categoryInfo) as Category[]).map((cat) => (
            <button
              key={cat}
              className={`group px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 ${
                category === cat
                  ? 'bg-purple-600 text-white shadow-xl'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 shadow-md'
              }`}
              onClick={() => setCategory(cat)}
            >
              <span className="text-2xl mr-2">{categoryInfo[cat].icon}</span>
              {categoryInfo[cat].title}
            </button>
          ))}
        </div>

        {/* Category Info */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            {categoryInfo[category].title}
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            {categoryInfo[category].description}
          </p>
        </div>

        {/* Upload form for Words */}
        {category === 'words' && (
          <div id="add-word" className="bg-gradient-to-br from-green-50 to-emerald-100 dark:from-gray-800 dark:to-gray-700 rounded-2xl shadow-lg p-6 mb-8">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">➕ Add a new word</h3>
            <form onSubmit={handleUpload} className="grid md:grid-cols-2 gap-4 items-start">
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Word (e.g., Hospital)"
                  value={newWord}
                  onChange={(e) => setNewWord(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-800"
                  required
                />
                <input
                  type="text"
                  placeholder="Description (optional)"
                  value={newWordDesc}
                  onChange={(e) => setNewWordDesc(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-800"
                />
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => setFiles(e.target.files)}
                  className="block w-full text-gray-700 dark:text-gray-200"
                  required
                />
              </div>
              <div className="flex items-end gap-3">
                <button
                  type="submit"
                  disabled={uploading || !newWord.trim() || !files || files.length === 0}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? 'Uploading…' : 'Add Word + Photos'}
                </button>
                <p className="text-sm text-emerald-800 dark:text-emerald-200">
                  You can select multiple images for the same word.
                </p>
              </div>
            </form>
          </div>
        )}

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="🔍 Search signs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-6 py-4 pl-12 border-2 border-gray-300 dark:border-gray-600 
                       rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                       focus:border-purple-500 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800
                       transition-all text-lg shadow-md"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl">
              🔍
            </span>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 
                         dark:hover:text-gray-300 transition-colors"
              >
                ✖
              </button>
            )}
          </div>
          {searchQuery && (
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Found {filteredSigns.length} sign{filteredSigns.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Signs Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400 text-lg">Loading signs...</p>
            </div>
          </div>
        ) : filteredSigns.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {filteredSigns.map((sign) => (
              <div
                key={sign.id}
                className="group bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl 
                         transition-all transform hover:scale-105 hover:-translate-y-2 p-4 cursor-pointer"
              >
                <div className="relative w-full aspect-square mb-3 bg-gradient-to-br from-purple-50 to-pink-50 
                             dark:from-gray-700 dark:to-gray-600 rounded-xl overflow-hidden">
                  <Image
                    src={sign.imagePath}
                    alt={sign.name}
                    fill
                    className="object-contain p-3"
                    unoptimized
                    onError={(e) => {
                      // Fallback to placeholder image
                      const target = e.target as HTMLImageElement;
                      target.src = '/signs/placeholder.png';
                    }}
                  />
                </div>
                <h3 className="text-center font-bold text-xl text-gray-900 dark:text-white mb-1">
                  {sign.name}
                </h3>
                {sign.description && (
                  <p className="text-center text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                    {sign.description}
                  </p>
                )}
                <div className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="w-full bg-purple-600 hover:bg-purple-700 text-white text-sm 
                                   font-semibold py-2 rounded-lg transition-colors">
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">😕</div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              No signs found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {searchQuery
                ? `No signs match "${searchQuery}". Try a different search term.`
                : 'No signs available in this category.'}
            </p>
          </div>
        )}

        {/* Stats */}
        {!loading && filteredSigns.length > 0 && (
          <div className="mt-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 text-white text-center">
            <h3 className="text-3xl font-bold mb-2">
              {filteredSigns.length} Signs Available
            </h3>
            <p className="text-purple-100">
              Keep exploring to master Indian Sign Language!
            </p>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
