import { useState } from 'react';
import { 
  Newspaper, Search, Calendar, Tag, TrendingUp, 
  ExternalLink, Filter, ThumbsUp, MessageCircle, Share2,
  ArrowRight
} from 'lucide-react';

interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  imageUrl: string;
  publishedDate: string;
  author: string;
  readTime: number;
  likes: number;
  comments: number;
  trending: boolean;
}

const defaultNews: NewsArticle[] = [
  {
    id: '1',
    title: 'Ethiopia Announces New Agricultural Export Incentives',
    summary: 'The government unveils new incentive packages for agricultural exporters to boost foreign exchange earnings.',
    content: 'The Ethiopian Ministry of Agriculture has announced a new set of incentives for agricultural exporters...',
    category: 'Policy',
    imageUrl: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800',
    publishedDate: '2024-01-15',
    author: 'Mekonnen Tadesse',
    readTime: 5,
    likes: 124,
    comments: 18,
    trending: true,
  },
  {
    id: '2',
    title: 'Coffee Prices Surge on International Markets',
    summary: 'Ethiopian Arabica coffee sees 15% price increase amid global supply concerns.',
    content: 'International coffee prices have surged following reports of lower global production...',
    category: 'Market',
    imageUrl: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800',
    publishedDate: '2024-01-14',
    author: 'Tigist Haile',
    readTime: 3,
    likes: 89,
    comments: 12,
    trending: true,
  },
  {
    id: '3',
    title: 'New Irrigation Technology to Boost Crop Yields',
    summary: 'Modern drip irrigation systems being deployed across Ethiopian farms show promising results.',
    content: 'Farmers adopting new irrigation technology are reporting significant improvements in crop yields...',
    category: 'Technology',
    imageUrl: 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?w=800',
    publishedDate: '2024-01-13',
    author: 'Dawit Yohannes',
    readTime: 4,
    likes: 156,
    comments: 24,
    trending: false,
  },
  {
    id: '4',
    title: 'Teff Production Reaches Record High',
    summary: 'Ethiopian staple crop sees unprecedented production volumes this harvest season.',
    content: 'Teff production has reached record levels this season, with farmers reporting excellent yields...',
    category: 'Production',
    imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800',
    publishedDate: '2024-01-12',
    author: 'Alemu Bekele',
    readTime: 3,
    likes: 203,
    comments: 31,
    trending: false,
  },
  {
    id: '5',
    title: 'Climate-Smart Agriculture Training Program Launched',
    summary: 'New initiative aims to train 10,000 farmers on climate-resilient farming practices.',
    content: 'A comprehensive training program on climate-smart agriculture has been launched...',
    category: 'Education',
    imageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800',
    publishedDate: '2024-01-11',
    author: 'Sara Mohammed',
    readTime: 6,
    likes: 178,
    comments: 45,
    trending: false,
  },
  {
    id: '6',
    title: 'Agricultural Machinery Import Duties Reduced',
    summary: 'Government cuts import duties on farm equipment to modernize agriculture sector.',
    content: 'In a bid to modernize Ethiopian agriculture, the government has reduced import duties...',
    category: 'Policy',
    imageUrl: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800',
    publishedDate: '2024-01-10',
    author: 'Bekele Tadesse',
    readTime: 4,
    likes: 92,
    comments: 8,
    trending: true,
  },
];

const categories = ['All', 'Policy', 'Market', 'Technology', 'Production', 'Education'];

const BusinessNews: React.FC = () => {
  const [articles, setArticles] = useState<NewsArticle[]>(defaultNews);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  const filteredArticles = articles.filter(article => {
    const matchesSearch = 
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.summary.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'All' || article.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const trendingArticles = articles.filter(a => a.trending);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Business News</h2>
        <p className="text-gray-500">Stay updated with agricultural news and market trends</p>
      </div>

      {/* Trending Banner */}
      {trendingArticles.length > 0 && (
        <div className="bg-linear-to-r from-green-600 to-emerald-600 rounded-2xl p-6 text-white mb-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5" />
            <span className="font-semibold">Trending Now</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {trendingArticles.slice(0, 3).map(article => (
              <div 
                key={article.id}
                className="bg-white/10 backdrop-blur rounded-xl p-4 cursor-pointer hover:bg-white/20 transition-colors"
                onClick={() => setSelectedArticle(article)}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 bg-white/20 rounded text-xs">{article.category}</span>
                </div>
                <h3 className="font-medium text-sm line-clamp-2">{article.title}</h3>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search news..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap ${
                filterCategory === cat 
                  ? 'bg-green-600 text-white' 
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* News Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredArticles.map((article) => (
          <div 
            key={article.id}
            className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => setSelectedArticle(article)}
          >
            <div className="h-40 bg-gray-200 relative">
              <img 
                src={article.imageUrl} 
                alt={article.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800';
                }}
              />
              <div className="absolute top-3 left-3">
                <span className="px-2 py-1 bg-green-600 text-white text-xs font-medium rounded">
                  {article.category}
                </span>
              </div>
              {article.trending && (
                <div className="absolute top-3 right-3">
                  <span className="px-2 py-1 bg-orange-500 text-white text-xs font-medium rounded flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> Trending
                  </span>
                </div>
              )}
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{article.title}</h3>
              <p className="text-sm text-gray-500 mb-3 line-clamp-2">{article.summary}</p>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {article.publishedDate}
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <ThumbsUp className="w-3 h-3" /> {article.likes}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-3 h-3" /> {article.comments}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredArticles.length === 0 && (
        <div className="text-center py-12">
          <Newspaper className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No news articles found</p>
        </div>
      )}
    </div>
  );
};

export default BusinessNews;
