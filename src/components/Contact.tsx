import { useState } from 'react';
import { 
  Mail, Phone, MapPin, User, MessageSquare, 
  Building, Clock, Globe, ExternalLink, Search, Filter,
  Briefcase, GraduationCap, Factory, Truck, Leaf, Warehouse, X,
  ChevronDown, ChevronUp
} from 'lucide-react';

// Ethiopian Agricultural Authority Contacts
interface AuthorityContact {
  id: string;
  name: string;
  organization: string;
  type: 'government' | 'university' | 'cooperative' | 'supplier' | 'processor' | 'logistics' | 'research' | 'agronomist';
  region: string;
  phone: string;
  email?: string;
  website?: string;
  address: string;
  services: string[];
}

const authorityContacts: AuthorityContact[] = [
  // Agronomists (10)
  { id: 'a1', name: 'Dr. Tadesse Gemeda', organization: 'Ethiopian Institute of Agricultural Research', type: 'agronomist', region: 'Addis Ababa', phone: '+251 91 123 4567', email: 'tadesse.g@eiar.gov.et', address: 'Addis Ababa, Ethiopia', services: ['Crop Science', 'Soil Management', 'Research'] },
  { id: 'a2', name: 'Dr. Meseret Tsegaye', organization: 'Ministry of Agriculture', type: 'agronomist', region: 'Addis Ababa', phone: '+251 91 234 5678', email: 'meseret.t@moa.gov.et', address: 'Addis Ababa, Ethiopia', services: ['Extension Services', 'Crop Production', 'Training'] },
  { id: 'a3', name: 'Prof. Bekele Hundie', organization: 'Addis Ababa University', type: 'agronomist', region: 'Addis Ababa', phone: '+251 91 345 6789', email: 'bekele.h@aau.edu.et', address: 'Addis Ababa, Ethiopia', services: ['Agronomy Research', 'Teaching', 'Consulting'] },
  { id: 'a4', name: 'Dr. Almaz Ayele', organization: 'Ethiopian Agricultural Transformation Agency', type: 'agronomist', region: 'Addis Ababa', phone: '+251 91 456 7890', email: 'almaz.a@ata.gov.et', address: 'Addis Ababa, Ethiopia', services: ['Sustainable Agriculture', 'Policy', 'Innovation'] },
  { id: 'a5', name: 'Dr. Worku Tessema', organization: 'Ethiopian Coffee and Tea Authority', type: 'agronomist', region: 'Addis Ababa', phone: '+251 91 567 8901', email: 'worku.t@ecta.gov.et', address: 'Addis Ababa, Ethiopia', services: ['Coffee Agronomy', 'Quality Improvement', 'Research'] },
  { id: 'a6', name: 'Dr. Yetneberk Kassie', organization: 'International Livestock Research Institute', type: 'agronomist', region: 'Addis Ababa', phone: '+251 91 678 9012', email: 'y.kassie@ilri.org', address: 'Addis Ababa, Ethiopia', services: ['Forage Agronomy', 'Livestock Feed', 'Research'] },
  { id: 'a7', name: 'Dr. Tamirat Bekele', organization: 'Ethiopian Biodiversity Institute', type: 'agronomist', region: 'Addis Ababa', phone: '+251 91 789 0123', email: 'tamirat.b@ebi.gov.et', address: 'Addis Ababa, Ethiopia', services: ['Crop Diversity', 'Seed Conservation', 'Research'] },
  { id: 'a8', name: 'Dr. Enyew Adgo', organization: 'Bahir Dar University', type: 'agronomist', region: 'Addis Ababa', phone: '+251 91 890 1234', email: 'enyew.a@bdu.edu.et', address: 'Addis Ababa, Ethiopia', services: ['Soil Science', 'Water Management', 'Research'] },
  { id: 'a9', name: 'Dr. Frehiwot Mulugeta', organization: 'Ethiopian Horticulture Development', type: 'agronomist', region: 'Addis Ababa', phone: '+251 91 901 2345', email: 'frehiwot.m@ehda.gov.et', address: 'Addis Ababa, Ethiopia', services: ['Horticulture', 'Greenhouse Management', 'Training'] },
  { id: 'a10', name: 'Dr. Getachew Sime', organization: 'CGIAR Ethiopia', type: 'agronomist', region: 'Addis Ababa', phone: '+251 91 012 3456', email: 'g.sime@cgiar.org', address: 'Addis Ababa, Ethiopia', services: ['Climate-Smart Agriculture', 'Research', 'Consulting'] },

  // Government Agencies (15)
  { id: '1', name: 'Dr. Fikadu Digafe', organization: 'Ministry of Agriculture', type: 'government', region: 'Addis Ababa', phone: '+251 11 551 0111', email: 'info@moa.gov.et', website: 'www.moa.gov.et', address: 'Addis Ababa, Ethiopia', services: ['Policy', 'Subsidies', 'Extension Services'] },
  { id: '2', name: 'Dr. Mulugeta Duguma', organization: 'Ethiopian Agricultural Authority', type: 'government', region: 'Addis Ababa', phone: '+251 11 646 0099', address: 'Addis Ababa, Ethiopia', services: ['Certification', 'Quality Control', 'Export'] },
  { id: '3', name: 'Mr. Bekele Desalegn', organization: 'National Meteorological Agency', type: 'government', region: 'Addis Ababa', phone: '+251 11 661 5711', email: 'nma@nma.gov.et', website: 'www.nma.gov.et', address: 'Addis Ababa, Ethiopia', services: ['Weather Forecast', 'Climate Data'] },
  { id: '4', name: 'Dr. Abera Debebe', organization: 'Ethiopian Institute of Agricultural Research', type: 'government', region: 'Addis Ababa', phone: '+251 11 646 2015', email: 'eiar@eiar.gov.et', address: 'Addis Ababa, Ethiopia', services: ['Research', 'Seed Development', 'Technology'] },
  { id: '5', name: 'Mr. Tadesse Menberu', organization: 'Agricultural Transformation Agency', type: 'government', region: 'Addis Ababa', phone: '+251 11 566 2019', email: 'info@ata.gov.et', website: 'www.ata.gov.et', address: 'Addis Ababa, Ethiopia', services: ['Transformation', 'Innovation', 'Coordination'] },
  { id: '6', name: 'Mrs. Genet Zewde', organization: 'Ministry of Water and Energy', type: 'government', region: 'Addis Ababa', phone: '+251 11 551 0222', address: 'Addis Ababa, Ethiopia', services: ['Irrigation', 'Water Rights', 'Energy'] },
  { id: '7', name: 'Mr. Solomon Haile', organization: 'National Bank of Ethiopia', type: 'government', region: 'Addis Ababa', phone: '+251 11 551 7430', address: 'Addis Ababa, Ethiopia', services: ['Agricultural Credit', 'Loans', 'Banking'] },
  { id: '8', name: 'Dr. Yemisrach Girma', organization: 'Ethiopia Coffee and Tea Authority', type: 'government', region: 'Addis Ababa', phone: '+251 11 551 8222', address: 'Addis Ababa, Ethiopia', services: ['Coffee Regulation', 'Export', 'Quality'] },
  { id: '9', name: 'Mr. Alemayehu Asfaw', organization: 'Livestock Development Authority', type: 'government', region: 'Addis Ababa', phone: '+251 11 416 0505', address: 'Addis Ababa, Ethiopia', services: ['Livestock', 'Veterinary', 'Dairy'] },
  { id: '10', name: 'Mrs. Tigist Hiko', organization: 'National Agricultural Library', type: 'government', region: 'Addis Ababa', phone: '+251 11 646 2345', address: 'Addis Ababa, Ethiopia', services: ['Documentation', 'Research', 'Information'] },
  { id: '11', name: 'Mr. Demeke Zewdu', organization: 'Pesticide Registration Authority', type: 'government', region: 'Addis Ababa', phone: '+251 11 551 4555', address: 'Addis Ababa, Ethiopia', services: ['Pesticide Registration', 'Safety'] },
  { id: '12', name: 'Dr. Bethlehem Kassa', organization: 'Environmental Protection Authority', type: 'government', region: 'Addis Ababa', phone: '+251 11 551 2999', address: 'Addis Ababa, Ethiopia', services: ['Environment', 'Sustainability', 'Compliance'] },
  { id: '13', name: 'Mr. Kebede Gebremichael', organization: 'Land Administration Authority', type: 'government', region: 'Addis Ababa', phone: '+251 11 551 8000', address: 'Addis Ababa, Ethiopia', services: ['Land Rights', 'Titles', 'Registration'] },
  { id: '14', name: 'Mrs. Hirut Gizaw', organization: 'Women and Children Affairs', type: 'government', region: 'Addis Ababa', phone: '+251 11 551 0111', address: 'Addis Ababa, Ethiopia', services: ['Women Farmers', 'Training', 'Support'] },
  { id: '15', name: 'Mr. Girma Taye', organization: 'Cooperative Development Agency', type: 'government', region: 'Addis Ababa', phone: '+251 11 551 3444', address: 'Addis Ababa, Ethiopia', services: ['Cooperative Formation', 'Support', 'Training'] },

  // Agricultural Universities (10)
  { id: '16', name: 'Prof. Amare Fissiha', organization: 'Addis Ababa University - College of Agriculture', type: 'university', region: 'Addis Ababa', phone: '+251 11 123 4567', email: 'registrar@aau.edu.et', address: 'Addis Ababa, Ethiopia', services: ['Education', 'Research', 'Extension'] },
  { id: '17', name: 'Prof. Lemma Zewdie', organization: 'Haromaya University', type: 'university', region: 'Harari', phone: '+251 25 666 0014', email: 'info@haramaya.edu.et', website: 'www.haramaya.edu.et', address: 'Harar, Ethiopia', services: ['Agronomy', 'Research', 'Training'] },
  { id: '18', name: 'Prof. Meskerem Legesse', organization: 'Arba Minch University', type: 'university', region: 'SNNPR', phone: '+251 23 214 0118', email: 'info@amu.edu.et', address: 'Arba Minch, Ethiopia', services: ['Horticulture', 'Fisheries', 'Research'] },
  { id: '19', name: 'Prof. Dereje Tsegaye', organization: 'Bahir Dar University', type: 'university', region: 'Amhara', phone: '+251 23 205 0333', email: 'info@bdu.edu.et', address: 'Bahir Dar, Ethiopia', services: ['Agricultural Engineering', 'Research'] },
  { id: '20', name: 'Prof. Sissay Tadesse', organization: 'Mekelle University', type: 'university', region: 'Tigray', phone: '+251 34 444 0118', email: 'info@mu.edu.et', address: 'Mekelle, Ethiopia', services: ['Dryland Agriculture', 'Research'] },
  { id: '21', name: 'Prof. Tigist Demsie', organization: 'Wolkite University', type: 'university', region: 'SNNPR', phone: '+251 23 111 0111', address: 'Wolkite, Ethiopia', services: ['Crop Science', 'Animal Science'] },
  { id: '22', name: 'Prof. Asrat Terefe', organization: 'Jimma University', type: 'university', region: 'Oromia', phone: '+251 47 111 0114', email: 'info@ju.edu.et', address: 'Jimma, Ethiopia', services: ['Coffee Research', 'Agriculture', 'Health'] },
  { id: '23', name: 'Prof. Mulugeta Yirga', organization: 'Hawassa University', type: 'university', region: 'SNNPR', phone: '+251 22 111 0111', email: 'info@hu.edu.et', address: 'Hawassa, Ethiopia', services: ['Agronomy', 'Forestry', 'Research'] },
  { id: '24', name: 'Prof. Ketema Bizu', organization: 'Debre Berhan University', type: 'university', region: 'Amhara', phone: '+251 23 444 0111', address: 'Debre Berhan, Ethiopia', services: ['Animal Science', 'Veterinary'] },
  { id: '25', name: 'Prof. Solomon Yilma', organization: 'Gondar University', type: 'university', region: 'Amhara', phone: '+251 58 114 0111', address: 'Gondar, Ethiopia', services: ['Agriculture', 'Natural Resources'] },

  // Cooperatives (7)
  { id: '44', name: 'Mr. Olkeba Lema', organization: 'Oromia Coffee Cooperative Union', type: 'cooperative', region: 'Oromia', phone: '+251 91 567 8901', address: 'Adama, Ethiopia', services: ['Coffee', 'Marketing', 'Export'] },
  { id: '45', name: 'Mr. Merga Belay', organization: 'Amhara Coffee Cooperative', type: 'cooperative', region: 'Amhara', phone: '+251 91 678 9012', address: 'Bahir Dar, Ethiopia', services: ['Coffee', 'Training', 'Marketing'] },
  { id: '46', name: 'Mrs. Genet Deressa', organization: 'SNNPR Womens Agricultural Coop', type: 'cooperative', region: 'SNNPR', phone: '+251 92 789 0123', address: 'Hawassa, Ethiopia', services: ['Vegetables', 'Dairy', 'Marketing'] },
  { id: '47', name: 'Mr. Tariku Wolde', organization: 'Tigray Highland Farmers Union', type: 'cooperative', region: 'Tigray', phone: '+251 93 890 1234', address: 'Mekelle, Ethiopia', services: ['Wheat', 'Barley', 'Support'] },
  { id: '48', name: 'Mrs. Almaz Tadesse', organization: 'Afar Pastoralist Cooperative', type: 'cooperative', region: 'Afar', phone: '+251 94 901 2345', address: 'Semera, Ethiopia', services: ['Livestock', 'Pastoral', 'Marketing'] },
  { id: '49', name: 'Mr. Lemma Tessema', organization: 'Benishangul Gumuz Forest Products', type: 'cooperative', region: 'Benishangul', phone: '+251 95 012 3456', address: 'Assosa, Ethiopia', services: ['Forest Products', 'Rubber', 'Honey'] },
  { id: '50', name: 'Mrs. Wubit Yirga', organization: 'Sidama Coffee Producers Cooperative', type: 'cooperative', region: 'SNNPR', phone: '+251 96 123 4567', address: 'Wolaita Sodo, Ethiopia', services: ['Coffee', 'Organic', 'Fair Trade'] },
];

const contactTypes = ['all', 'agronomist', 'government', 'university', 'cooperative'];

const typeIcons: Record<string, any> = {
  agronomist: User,
  government: Briefcase,
  university: GraduationCap,
  cooperative: Building,
  supplier: Factory,
  processor: Warehouse,
  logistics: Truck,
  research: Leaf,
};

const Contact: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedContact, setSelectedContact] = useState<AuthorityContact | null>(null);
  const [showStats, setShowStats] = useState(false);

  const filteredContacts = authorityContacts.filter(contact => {
    const matchesSearch = 
      contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.organization.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.services.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = filterType === 'all' || contact.type === filterType;
    return matchesSearch && matchesType;
  });

  const contactInfo = [
    { icon: MapPin, label: 'Address', value: 'Bole Road, Addis Ababa, Ethiopia' },
    { icon: Phone, label: 'Phone', value: '+251 11 123 4567' },
    { icon: Mail, label: 'Email', value: 'info@agrospace.et' },
    { icon: Globe, label: 'Website', value: 'www.agrospace.et' },
  ];

  const stats = {
    total: authorityContacts.length,
    government: authorityContacts.filter(c => c.type === 'government').length,
    universities: authorityContacts.filter(c => c.type === 'university').length,
    cooperatives: authorityContacts.filter(c => c.type === 'cooperative').length,
    agronomists: authorityContacts.filter(c => c.type === 'agronomist').length,
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Agricultural Authority Contacts</h2>
        <p className="text-gray-500">Directory of agricultural institutions, agencies, and service providers in Ethiopia</p>
      </div>

      {/* Stats Banner */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6 overflow-hidden">
        <button
          onClick={() => setShowStats(!showStats)}
          className="w-full px-6 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-4">
            <h3 className="font-semibold text-gray-900">Statistics Overview</h3>
            <div className="flex items-center gap-3 text-sm">
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full">TOTAL CONTACTS {stats.total}</span>
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full">GOVERNMENT {stats.government}</span>
              <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full">UNIVERSITIES {stats.universities}</span>
              <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full">COOPERATIVES {stats.cooperatives}</span>
            </div>
          </div>
          {showStats ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
        </button>
        
        {showStats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-6 border-t border-gray-100">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Building className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Total Contacts</p>
                  <p className="text-xl font-bold text-gray-900">{stats.total}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Briefcase className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Government</p>
                  <p className="text-xl font-bold text-gray-900">{stats.government}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <GraduationCap className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Universities</p>
                  <p className="text-xl font-bold text-gray-900">{stats.universities}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Building className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Cooperatives</p>
                  <p className="text-xl font-bold text-gray-900">{stats.cooperatives}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search contacts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {contactTypes.map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                filterType === type 
                  ? 'bg-green-600 text-white' 
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {type === 'all' ? 'All' : type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contact Directory */}
        <div className="space-y-4 max-h-175 overflow-y-auto pr-2">
          {filteredContacts.map((contact) => {
            const IconComponent = typeIcons[contact.type] || Building;
            return (
              <div 
                key={contact.id}
                onClick={() => setSelectedContact(contact)}
                className={`bg-white rounded-xl p-4 shadow-sm border cursor-pointer transition-all hover:shadow-md ${
                  selectedContact?.id === contact.id ? 'border-green-500 ring-2 ring-green-100' : 'border-gray-100'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${
                    contact.type === 'agronomist' ? 'bg-amber-100' :
                    contact.type === 'government' ? 'bg-green-100' :
                    contact.type === 'university' ? 'bg-purple-100' :
                    contact.type === 'cooperative' ? 'bg-orange-100' :
                    contact.type === 'supplier' ? 'bg-blue-100' :
                    'bg-gray-100'
                  }`}>
                    <IconComponent className={`w-5 h-5 ${
                      contact.type === 'agronomist' ? 'text-amber-600' :
                      contact.type === 'government' ? 'text-green-600' :
                      contact.type === 'university' ? 'text-purple-600' :
                      contact.type === 'cooperative' ? 'text-orange-600' :
                      contact.type === 'supplier' ? 'text-blue-600' :
                      'text-gray-600'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900">{contact.organization}</h3>
                    <p className="text-sm text-gray-500">{contact.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full capitalize">
                        {contact.type}
                      </span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-500">{contact.region}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Contact Details / Form */}
        <div className="space-y-6">
          {selectedContact ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{selectedContact.organization}</h3>
                  <p className="text-gray-500">{selectedContact.name}</p>
                </div>
                <button 
                  onClick={() => setSelectedContact(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">{selectedContact.address}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <a href={`tel:${selectedContact.phone}`} className="text-sm text-green-600 hover:underline">
                    {selectedContact.phone}
                  </a>
                </div>
                {selectedContact.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <a href={`mailto:${selectedContact.email}`} className="text-sm text-green-600 hover:underline">
                      {selectedContact.email}
                    </a>
                  </div>
                )}
                {selectedContact.website && (
                  <div className="flex items-center gap-3">
                    <Globe className="w-4 h-4 text-gray-400" />
                    <a href={`https://${selectedContact.website}`} target="_blank" rel="noopener noreferrer" className="text-sm text-green-600 hover:underline flex items-center gap-1">
                      {selectedContact.website}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>

              <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Services:</p>
                <div className="flex gap-2 flex-wrap">
                  {selectedContact.services.map((service, index) => (
                    <span key={index} className="px-3 py-1 bg-green-50 text-green-700 text-xs rounded-full">
                      {service}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Clock className="w-5 h-5 text-blue-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Office Hours</h2>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Monday - Friday</span>
                  <span className="font-medium">8:00 AM - 6:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Saturday</span>
                  <span className="font-medium">9:00 AM - 2:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Sunday</span>
                  <span className="font-medium text-red-500">Closed</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Contact;