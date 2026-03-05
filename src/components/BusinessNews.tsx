import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  Newspaper, Search, Calendar, Tag, TrendingUp, 
  ExternalLink, Filter, ThumbsUp, MessageCircle, Share2,
  ArrowRight, X, RefreshCw, AlertCircle, Bookmark,
  Clock, Eye, ChevronLeft, ChevronRight, Globe
} from 'lucide-react';

type Language = 'am' | 'en';

interface NewsArticle {
  id: string;
  title: { am: string; en: string };
  summary: { am: string; en: string };
  content: { am: string; en: string };
  category: { am: string; en: string };
  imageUrl: string;
  publishedDate: string;
  author: string;
  readTime: number;
  likes: number;
  comments: number;
  views: number;
  trending: boolean;
  saved?: boolean;
}

// Articles in English and Amharic
const defaultNews: NewsArticle[] = [
  {
    id: '1',
    title: {
      am: 'ኢትዮጵያ አዲስ የግብርና ምርቶች ወደ ውጭ መላኪያ ማበረታቻዎችን አወጀች',
      en: 'Ethiopia Announces New Agricultural Export Incentives'
    },
    summary: {
      am: 'መንግስት የውጭ ምንዛሪ ገቢን ለማሳደግ ለግብርና ምርቶች ወደ ውጭ አውጪዎች አዲስ የማበረታቻ ፓኬጆችን ይፋ አደረገ።',
      en: 'The government unveils new incentive packages for agricultural exporters to boost foreign exchange earnings.'
    },
    content: {
      am: `የኢትዮጵያ ግብርና ሚኒስቴር የውጭ ምንዛሪ ገቢን ለማሳደግ በሚደረገው ብሔራዊ ስትራቴጂ መሠረት ለግብርና ምርቶች ወደ ውጭ አውጪዎች አዲስ የማበረታቻ ፓኬጆችን ዛሬ ይፋ አደረገ። እነዚህ እርምጃዎች የታክስ ቅነሳ፣ የተስተካከለ የጉምሩክ ሥርዓት እና ቅድሚያ የሚሰጠው የብድር አገልግሎትን ያካትታሉ።

"ይህ ተነሳሽነት ገበሬዎችን እና ንግዶችን ወደ ውጭ መላኪያ እንዲያመሩ ለማበረታታት ያለመ ነው" ብለዋል የግብርና ሚኒስትር ግርማ አመንቴ በአዲስ አበባ በሰጡት ጋዜጣዊ መግለጫ። "በግብርናው ዘርፍ ከፍተኛ አቅም አለን፣ እነዚህ ማበረታቻዎች ይህንን አቅም ሙሉ በሙሉ እውን ለማድረግ ይረዳሉ።"

ዋና ዋና ዒላማ የተደረጉ ምርቶች ቡና፣ የቅባት እህሎች፣ ጥራጥሬዎች፣ የተቆረጡ አበቦች እና ፍራፍሬና አትክልቶች ናቸው። መንግሥት በሚቀጥለው የበጀት ዓመት የግብርና ምርቶች ወደ ውጭ መላኪያ ገቢን በ25 በመቶ ለማሳደግ አቅዷል።

ወደ ውጭ አውጪዎች ማህበራት ይህንን አዋጅ በደስታ ተቀብለውታል፣ ምንም እንኳን አንዳንዶቹ በአሁኑ ጊዜ ንግድን እያስተጓጎሉ ያሉትን የሎጂስቲክስ እና የመሠረተ ልማት ችግሮች ለመፍታት ተጨማሪ እርምጃዎችን እንዲወሰዱ ጠይቀዋል።`,
      en: `The Ethiopian Ministry of Agriculture has announced a new set of incentives for agricultural exporters as part of the national strategy to increase foreign exchange earnings. These measures include tax breaks, streamlined customs procedures, and preferential access to credit.

"This initiative aims to encourage farmers and businesses to focus more on exports," said Agriculture Minister Girma Amente during a press conference in Addis Ababa. "We have enormous potential in the agricultural sector, and these incentives will help realize it fully."

Key targeted products include coffee, oilseeds, pulses, cut flowers, and fruits and vegetables. The government plans to increase agricultural export revenues by 25% over the next fiscal year.

Exporters' associations have welcomed the announcement, though some have called for additional measures to address logistics and infrastructure issues currently hampering trade.`
    },
    category: {
      am: 'ፖሊሲ',
      en: 'Policy'
    },
    imageUrl: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800',
    publishedDate: '2024-01-15',
    author: 'Mekonnen Tadesse',
    readTime: 5,
    likes: 124,
    comments: 18,
    views: 1240,
    trending: true,
  },
  {
    id: '2',
    title: {
      am: 'የቡና ዋጋ በአለም አቀፍ ገበያዎች ከፍተኛ ጭማሪ አሳይቷል',
      en: 'Coffee Prices Surge on International Markets'
    },
    summary: {
      am: 'የኢትዮጵያ አረቢካ ቡና በአለም አቀፍ አቅርቦት ስጋት ምክንያት 15 በመቶ የዋጋ ጭማሪ አሳይቷል።',
      en: 'Ethiopian Arabica coffee sees 15% price increase amid global supply concerns.'
    },
    content: {
      am: `የአለም አቀፍ የቡና ዋጋ በዓለም አቀፍ የምርት መጠን መቀነስ ሪፖርቶች ምክንያት ከፍ ብሏል፣ የኢትዮጵያ አረቢካ ቡና ባለፈው ሳምንት በ15 በመቶ ጭማሪ አሳይቷል።

በደቡብ አሜሪካ እና በደቡብ ምሥራቅ እስያ በሚገኙ ዋና ዋና ቡና አምራች አገሮች ውስጥ አሉታዊ የአየር ሁኔታ በዓለም አቀፍ አቅርቦት ላይ ስጋት ፈጥሯል፣ ይህም ገዢዎች ወደ ከፍተኛ ጥራት ወዳለው የኢትዮጵያ ቡና እንዲዞሩ አድርጓቸዋል።

"ለቡናችን ያለው ፍላጎት ከመቼውም ጊዜ በላይ ጠንካራ ነው" ብለዋል የኦሮሚያ ቡና አምራች ህብረት ስራ ማህበራት ማህበር ኃላፊ ታደሰ መስቀላ። "ገዢዎች በተለይ የአረቢካ ቡናችንን ልዩ የሆነ ጣዕም ይወዳሉ፣ እና ይህ የዋጋ ጭማሪ በቀጥታ ለገበሬዎቻችን ይጠቅማል።"

ነገር ግን፣ የኢንዱስትሪ ባለሙያዎች የዋጋ ጭማሪው በአጎራባች አገሮች በኩል ኦፊሴላዊ ያልሆነ የወጪ ንግድ እንዲጨምር ሊያደርግ እንደሚችል አስጠንቅቀዋል፣ ይህም መንግሥት ውድ የሆነ የታክስ ገቢ እንዲያጣ ያደርጋል።

ኢትዮጵያ በአፍሪካ ቀዳሚ የቡና አምራች ስትሆን፣ በግምት 15 ሚሊዮን የሚሆኑ ሰዎች ከዘርፉ ገቢያቸውን ያገኛሉ።`,
      en: `International coffee prices have surged following reports of lower global production, with Ethiopian Arabica coffee experiencing a particularly strong 15% increase over the past week.

Adverse weather conditions in major coffee-producing countries in South America and Southeast Asia have raised concerns about global supply, driving buyers to turn to high-quality Ethiopian coffees.

"Demand for our coffee has never been stronger," said Tadesse Meskela, head of the Oromia Coffee Farmers Cooperative Union. "Buyers particularly appreciate the unique flavor profile of our Arabica, and this price surge is directly benefiting our farmers."

However, industry experts warn that the price surge could also lead to increased unofficial exports through neighboring countries, depriving the government of valuable tax revenue.

Ethiopia is Africa's largest coffee producer, with approximately 15 million people depending on the sector for their livelihoods.`
    },
    category: {
      am: 'ገበያ',
      en: 'Market'
    },
    imageUrl: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800',
    publishedDate: '2024-01-14',
    author: 'Tigist Haile',
    readTime: 3,
    likes: 89,
    comments: 12,
    views: 890,
    trending: true,
  },
  {
    id: '3',
    title: {
      am: 'አዲስ የመስኖ ቴክኖሎጂ የሰብል ምርትን ያሳድጋል',
      en: 'New Irrigation Technology to Boost Crop Yields'
    },
    summary: {
      am: 'በኢትዮጵያ እርሻዎች ላይ እየተሰማሩ ያሉ ዘመናዊ የሚረጭ የመስኖ ሥርዓቶች አበረታች ውጤት እያስገኙ ነው።',
      en: 'Modern drip irrigation systems being deployed across Ethiopian farms show promising results.'
    },
    content: {
      am: `በመላው ኢትዮጵያ አዲስ የመስኖ ቴክኖሎጂን እየተጠቀሙ ያሉ ገበሬዎች በሰብል ምርት ላይ ከፍተኛ መሻሻል እያስመዘገቡ ነው፣ አንዳንዶቹ በአትክልትና ፍራፍሬ ላይ እስከ 40 በመቶ ጭማሪ አሳይተዋል።

በግብርና ሚኒስቴር ከዓለም አቀፍ የልማት ድርጅቶች ጋር በመተባበር የሚካሄደው ፕሮጀክት ባለፈው ዓመት ከ5,000 ሄክታር በላይ የእርሻ መሬት ላይ የሚረጭ የመስኖ ሥርዓቶችን ጭኗል።

"ከዚህ በፊት ሙሉ በሙሉ በዝናብ ላይ እንመረኮዝ ነበር፣ ይህም ምርታችንን በጣም ያልተጠበቀ ያደርገው ነበር" ይላል በኦሮሚያ ክልል ዚዋይ አካባቢ ገበሬ የሆነው ኃይሉ ገብሬ። "አሁን በሚረጭ መስኖ ዓመቱን ሙሉ ማምረት እንችላለን እናም ምርታችን በእጥፍ አድጓል።"

ቴክኖሎጂው የውሃ አጠቃቀምንም በእጅጉ ይቀንሳል፣ ይህም በድርቅ በሚጠቃ አካባቢዎች ትልቅ ጥቅም ነው። ሚኒስቴሩ በ2025 ፕሮግራሙን ወደ ተጨማሪ 20,000 ሄክታር ለማስፋት አቅዷል።

ነገር ግን፣ ተቺዎች የእነዚህ ሥርዓቶች የመጀመሪያ ወጪ ለብዙ አነስተኛ ገበሬዎች ከልክ ያለፈ ከፍተኛ ነው ሲሉ ይከራከራሉ እናም ቴክኖሎጂውን ለሁሉም ተደራሽ ለማድረግ የበለጠ ድጎማ እንዲደረግ ይጠይቃሉ።`,
      en: `Farmers adopting new irrigation technology across Ethiopia are reporting significant improvements in crop yields, with some seeing increases of up to 40% for vegetable crops.

The project, supported by the Ministry of Agriculture in partnership with international development organizations, has installed drip irrigation systems on over 5,000 hectares of farmland over the past year.

"Before, we relied entirely on rainfall, which made our production very unpredictable," says Hailu Gebre, a farmer in the Ziway area of Oromia region. "With drip irrigation, we can now farm year-round and our yields have more than doubled."

The technology also significantly reduces water usage, a major boon in drought-prone areas. The ministry plans to expand the program to an additional 20,000 hectares by 2025.

Critics argue, however, that the initial cost of these systems remains prohibitive for many smallholder farmers and call for greater subsidies to make the technology accessible to all.`
    },
    category: {
      am: 'ቴክኖሎጂ',
      en: 'Technology'
    },
    imageUrl: 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?w=800',
    publishedDate: '2024-01-13',
    author: 'Dawit Yohannes',
    readTime: 4,
    likes: 156,
    comments: 24,
    views: 1560,
    trending: false,
  },
  {
    id: '4',
    title: {
      am: 'የጤፍ ምርት ከፍተኛ ደረጃ ላይ ደርሷል',
      en: 'Teff Production Reaches Record High'
    },
    summary: {
      am: 'የኢትዮጵያ ዋና ሰብል በዚህ የመኸር ወቅት ከዚህ በፊት ታይቶ የማይታወቅ የምርት መጠን አስመዝግቧል።',
      en: 'Ethiopian staple crop sees unprecedented production volumes this harvest season.'
    },
    content: {
      am: `በግብርና ሚኒስቴር የቅርብ ጊዜ ሪፖርት መሠረት የጤፍ ምርት በዚህ ወቅት ከፍተኛ ደረጃ ላይ ደርሷል፣ ገበሬዎች በሁሉም ዋና ዋና አምራች አካባቢዎች እጅግ በጣም ጥሩ ምርት እያስመዘገቡ ነው።

አጠቃላይ ምርት 65 ሚሊዮን ኩንታል እንደሚደርስ ይጠበቃል፣ ይህም ካለፈው ዓመት 18 በመቶ ጭማሪ ነው። ጭማሪው ምቹ የአየር ሁኔታ፣ የተሻሻለ የማዳበሪያ አጠቃቀም እና የተሻሻሉ የጤፍ ዝርያዎችን በመጠቀም እንደሆነ ተገልጿል።

"ይህ ልዩ ምርት ለአገራችን የምግብ ዋስትና ትልቅ ዜና ነው" ብለዋል የግብርና ሚኒስትር ግርማ አመንቴ። "ጤፍ በጣም አስፈላጊው ሰብላችን ነው፣ እናም ይህ የምርት ጭማሪ ዋጋን ለማረጋጋት እና ሁሉም ኢትዮጵያውያን መሠረታዊ ምግባቸውን ማግኘታቸውን ለማረጋገጥ ይረዳል።"

ነገር ግን፣ ገበሬዎች ከመጠን በላይ አቅርቦት ምክንያት ሊከሰት የሚችለውን የዋጋ ቅነሳ ያስጠነቅቃሉ። የኢትዮጵያ ገበሬዎች ብሔራዊ ማህበር መንግሥት የገበሬዎችን ኑሮ ለመጠበቅ ትርፍ ምርቱን በተረጋገጠ ዋጋ እንዲገዛ ጠይቋል።

ጤፍ፣ ከኢትዮጵያ የመጣ ጥንታዊ እህል፣ ከግሉተን ነፃ እንደ ሱፐር ምግብ በዓለም አቀፍ ደረጃ ተወዳጅነትን አትርፏል፣ ይህም ለኢትዮጵያ አምራቾች አዲስ የወጪ ንግድ እድሎችን ፈጥሯል።`,
      en: `Teff production has reached record levels this season, with farmers reporting excellent yields across all major producing regions, according to the latest report from the Ministry of Agriculture.

Total production is expected to reach 65 million quintals, an 18% increase over last year. The increase is attributed to favorable weather conditions, improved fertilizer use, and the adoption of improved teff varieties.

"This exceptional harvest is great news for our country's food security," said Agriculture Minister Girma Amente. "Teff is our most important crop, and this production increase will help stabilize prices and ensure all Ethiopians have access to their staple food."

However, farmers warn against falling prices that could result from oversupply. The Ethiopian Farmers' National Union is calling on the government to purchase the surplus production at guaranteed prices to protect farmers' livelihoods.

Teff, an ancient grain native to Ethiopia, has gained international popularity as a gluten-free superfood, creating new export opportunities for Ethiopian producers.`
    },
    category: {
      am: 'ምርት',
      en: 'Production'
    },
    imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800',
    publishedDate: '2024-01-12',
    author: 'Alemu Bekele',
    readTime: 3,
    likes: 203,
    comments: 31,
    views: 2030,
    trending: false,
  },
  {
    id: '5',
    title: {
      am: 'አየር ንብረትን መቋቋም የሚችል የግብርና ሥልጠና መርሃ ግብር ተጀመረ',
      en: 'Climate-Smart Agriculture Training Program Launched'
    },
    summary: {
      am: 'አዲስ ተነሳሽነት 10,000 ገበሬዎችን አየር ንብረትን መቋቋም በሚችሉ የግብርና ልምዶች ላይ ለማሠልጠን ያለመ ነው።',
      en: 'New initiative aims to train 10,000 farmers on climate-resilient farming practices.'
    },
    content: {
      am: `በአየር ንብረት ለውጥ ላይ የተመሠረተ አጠቃላይ የሥልጠና መርሃ ግብር በግብርና ሚኒስቴር ከተባበሩት መንግሥታት የልማት ፕሮግራም ጋር በመተባበር ተጀመረ።

ለሦስት ዓመታት የሚቆየው መርሃ ግብሩ በኢትዮጵያ በአየር ንብረት በጣም ተጋላጭ በሆኑ አካባቢዎች 10,000 ገበሬዎችን ለማሠልጠን ያለመ ነው፣ ይህም በኦሮሚያ እና በሶማሌ ደረቅ ቆላማ አካባቢዎች እንዲሁም በአማራ እና በትግራይ ለአፈር መሸርሸር ተጋላጭ የሆኑ ደጋማ አካባቢዎችን ያጠቃልላል።

"የአየር ንብረት ለውጥ ለግብርናችን ትልቁ ስጋት ነው" ብለዋል የፕሮግራሙ አስተባባሪ ሳራ መሐመድ። "ገበሬዎቻችን እያደገ ላለው ሕዝባችን በቂ ምግብ ማምረት ከፈለጉ ከእነዚህ አዳዲስ ተግዳሮቶች ጋር እንዲላመዱ መርዳት አለብን።"

ሥልጠናው እንደ አፈር ጥበቃ፣ ውሃ አጠራቅም፣ ድርቅን መቋቋም የሚችሉ ሰብሎች፣ አግሮ ፎረስትሪ እና ለሰብል እቅድ የአየር ሁኔታ መረጃ አጠቃቀምን የመሳሰሉ ርዕሶችን ይሸፍናል።

ተሳታፊዎች የተማሩትን ተግባራዊ ለማድረግ የሚረዷቸውን የተሻሻሉ ዘሮች እና አነስተኛ የእርሻ መሣሪያዎችን የያዙ የመነሻ ኪቶችን ያገኛሉ። መርሃ ግብሩ ሲጠናቀቅ የሰለጠኑ የኤክስቴንሽን ሠራተኞች ኔትወርክ ለግብርና ማህበረሰቦች ቀጣይነት ያለው ድጋፍ ይሰጣል።

ዩኤንዲፒ ለፕሮግራሙ 5 ሚሊዮን ዶላር እያበረከተ ሲሆን የኢትዮጵያ መንግሥት የሥልጠና ተቋማት እና ሠራተኞችን ይሰጣል።`,
      en: `A comprehensive training program on climate-smart agriculture has been launched by the Ministry of Agriculture in collaboration with the United Nations Development Programme (UNDP).

The three-year program aims to train 10,000 farmers in Ethiopia's most climate-vulnerable regions, including drought-prone lowlands of Oromia and Somali, as well as erosion-prone highlands of Amhara and Tigray.

"Climate change is the biggest threat to our agriculture," said Sara Mohammed, the program coordinator. "We need to help our farmers adapt to these new challenges if they are to continue producing enough food for our growing population."

The training will cover topics such as soil conservation, water harvesting, drought-resistant crops, agroforestry, and use of weather information for crop planning.

Participants will also receive starter kits containing improved seeds and small-scale farm equipment to help them implement what they've learned. Upon completion of the program, a network of trained extension workers will provide ongoing support to farming communities.

UNDP is contributing $5 million to the program, while the Ethiopian government provides training facilities and personnel.`
    },
    category: {
      am: 'ትምህርት',
      en: 'Education'
    },
    imageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800',
    publishedDate: '2024-01-11',
    author: 'Sara Mohammed',
    readTime: 6,
    likes: 178,
    comments: 45,
    views: 1780,
    trending: false,
  },
  {
    id: '6',
    title: {
      am: 'የግብርና መሣሪያዎች የማስመጫ ቀረጥ ተቀነሰ',
      en: 'Agricultural Machinery Import Duties Reduced'
    },
    summary: {
      am: 'መንግሥት የግብርናውን ዘርፍ ለማዘመን በእርሻ መሣሪያዎች ላይ የሚጣለውን የማስመጫ ቀረጥ ቀነሰ።',
      en: 'Government cuts import duties on farm equipment to modernize agriculture sector.'
    },
    content: {
      am: `የኢትዮጵያን ግብርና ለማዘመን በማሰብ መንግሥት በተለያዩ የግብርና ማሽነሪዎችና መሣሪያዎች ላይ የሚጣለውን የማስመጫ ቀረጥ ቀንሷል፣ በአንዳንድ ዕቃዎች ላይ ቅናሹ እስከ 50 በመቶ ደርሷል።

አዲሱ ፖሊሲ፣ በዚህ ወር ተግባራዊ የሆነው፣ በትራክተሮች፣ በኮምባይነሮች፣ በመስኖ ሥርዓቶች እና በሌሎች የግብርና መሣሪያዎች ላይ ተፈጻሚ ይሆናል። የግብርና ሜካናይዜሽንን ለማሳደግ እና ምርታማነትን ለማሻሻል የመንግሥት ሰፊ ስትራቴጂ አካል ነው።

"ግብርናችንን ከባህላዊ ዘዴዎች ወደ ዘመናዊ ቴክኒኮች መቀየር አለብን" ብለዋል የገንዘብ ሚኒስትር አሕመድ ሺዴ ፖሊሲውን ሲያስተዋውቁ። "እነዚህ የታሪፍ ቅነሳዎች ዘመናዊ መሣሪያዎችን ለገበሬዎቻችን እና ለአግሪ-ቢዝነሶች የበለጠ ተመጣጣኝ ያደርጋቸዋል።"

የኢትዮጵያ የግብርና ማሽነሪዎች ማህበር ውሳኔውን ተቀብሏል ነገር ግን አነስተኛ ገበሬዎች የብድር አገልግሎት ማግኘት አለመቻል እና በገጠር አካባቢዎች የድህረ ሽያጭ አገልግሎት ማዕከላት እጥረት ጨምሮ ተግዳሮቶች አሉ ብሏል።

መንግሥት በዋና ዋና የግብርና ወረዳዎች የማሽነሪ ኪራይ ማዕከላትን ለማቋቋም አቅዷል፣ ይህም ገበሬዎች በቀጥታ ሳይገዙ መሣሪያዎችን እንዲያገኙ ያስችላቸዋል።`,
      en: `In a bid to modernize Ethiopian agriculture, the government has reduced import duties on a wide range of farm machinery and equipment, with cuts of up to 50% on some items.

The new policy, effective this month, applies to tractors, combine harvesters, irrigation systems, and other farm equipment. It is part of the government's broader strategy to increase agricultural mechanization and improve productivity.

"We need to move our agriculture from traditional methods to modern techniques," said Finance Minister Ahmed Shide during the policy launch. "These duty reductions will make modern equipment more affordable for our farmers and agribusinesses."

The Ethiopian Agricultural Machinery Association has welcomed the move but noted that challenges remain, including limited access to credit for smallholder farmers and a lack of after-sales service centers in rural areas.

The government also plans to establish machinery hiring centers in major farming districts, allowing farmers to access equipment without having to purchase it outright.`
    },
    category: {
      am: 'ፖሊሲ',
      en: 'Policy'
    },
    imageUrl: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800',
    publishedDate: '2024-01-10',
    author: 'Bekele Tadesse',
    readTime: 4,
    likes: 92,
    comments: 8,
    views: 920,
    trending: true,
  },
];

const categories = {
  am: ['ሁሉም', 'ፖሊሲ', 'ገበያ', 'ቴክኖሎጂ', 'ምርት', 'ትምህርት'],
  en: ['All', 'Policy', 'Market', 'Technology', 'Production', 'Education']
};

// Composant de changement de langue
const LanguageSwitcher: React.FC<{
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
}> = ({ currentLang, onLanguageChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const languages = [
    { code: 'am' as Language, name: 'አማርኛ', flag: '🇪🇹' },
    { code: 'en' as Language, name: 'English', flag: '🇬🇧' }
  ];

  const currentLanguage = languages.find(lang => lang.code === currentLang);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
        aria-label="Change language"
        aria-expanded={isOpen}
      >
        <Globe className="w-4 h-4 text-gray-600" />
        <span className="text-sm font-medium">{currentLanguage?.flag} {currentLanguage?.name}</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50 animate-fadeIn">
          {languages.map(lang => (
            <button
              key={lang.code}
              onClick={() => {
                onLanguageChange(lang.code);
                setIsOpen(false);
              }}
              className={`w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2 ${
                currentLang === lang.code ? 'bg-green-50 text-green-600' : ''
              }`}
            >
              <span>{lang.flag}</span>
              <span className="text-sm">{lang.name}</span>
              {currentLang === lang.code && (
                <span className="ml-auto text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full">
                  ✓
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// Composant de skeleton loader
const NewsCardSkeleton = () => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-pulse">
    <div className="h-40 bg-gray-200" />
    <div className="p-4 space-y-3">
      <div className="flex gap-2">
        <div className="h-5 w-16 bg-gray-200 rounded" />
        <div className="h-5 w-16 bg-gray-200 rounded" />
      </div>
      <div className="h-5 bg-gray-200 rounded w-3/4" />
      <div className="space-y-2">
        <div className="h-4 bg-gray-200 rounded" />
        <div className="h-4 bg-gray-200 rounded w-5/6" />
      </div>
      <div className="flex justify-between pt-2">
        <div className="h-3 w-20 bg-gray-200 rounded" />
        <div className="flex gap-3">
          <div className="h-3 w-12 bg-gray-200 rounded" />
          <div className="h-3 w-12 bg-gray-200 rounded" />
        </div>
      </div>
    </div>
  </div>
);

// Composant d'image avec fallback
const NewsImage: React.FC<{ src: string; alt: string; className?: string }> = ({ src, alt, className }) => {
  const [imgError, setImgError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  if (imgError) {
    return (
      <div className={`bg-linear-to-br from-green-50 to-emerald-50 flex items-center justify-center ${className}`}>
        <Newspaper className="w-12 h-12 text-green-300" />
      </div>
    );
  }

  return (
    <div className="relative">
      {isLoading && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse" />
      )}
      <img
        src={src}
        alt={alt}
        className={`${className} ${isLoading ? 'opacity-0' : 'opacity-100 transition-opacity duration-300'}`}
        onError={() => setImgError(true)}
        onLoad={() => setIsLoading(false)}
        loading="lazy"
      />
    </div>
  );
};

// Composant de modal pour les articles
const NewsModal: React.FC<{
  article: NewsArticle;
  language: Language;
  onClose: () => void;
  onSave: (id: string) => void;
  onShare: (article: NewsArticle) => void;
}> = ({ article, language, onClose, onSave, onShare }) => {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [onClose]);

  const getLocalizedText = (textObj: { am: string; en: string }) => {
    return textObj[language] || textObj.en;
  };

  const getLocalizedCategory = (categoryObj: { am: string; en: string }) => {
    return categoryObj[language] || categoryObj.en;
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div 
        className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-gray-100 p-4 flex justify-between items-center">
          <h2 id="modal-title" className="text-xl font-bold text-gray-900">
            {getLocalizedText(article.title)}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="relative h-64 md:h-96 rounded-xl overflow-hidden mb-6">
            <NewsImage src={article.imageUrl} alt={getLocalizedText(article.title)} className="w-full h-full object-cover" />
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="px-3 py-1 bg-green-600 text-white text-sm font-medium rounded-full">
                {getLocalizedCategory(article.category)}
              </span>
              {article.trending && (
                <span className="px-3 py-1 bg-orange-500 text-white text-sm font-medium rounded-full flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" /> {language === 'am' ? 'ተወዳጅ' : 'Trending'}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {new Date(article.publishedDate).toLocaleDateString(
                language === 'am' ? 'am-ET' : 'en-US',
                {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                }
              )}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {article.readTime} {language === 'am' ? 'ደቂቃ ንባብ' : 'min read'}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              {article.views} {language === 'am' ? 'ተመልካቾች' : 'views'}
            </span>
          </div>

          <div className="prose max-w-none mb-6">
            <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-line">
              {getLocalizedText(article.content)}
            </p>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <div className="flex items-center gap-4">
              <button 
                className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-xl hover:bg-green-100 transition-colors"
                aria-label={language === 'am' ? 'እወዳለሁ' : 'Like'}
              >
                <ThumbsUp className="w-4 h-4" />
                <span>{article.likes}</span>
              </button>
              <button 
                className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors"
                aria-label={language === 'am' ? 'አስተያየት' : 'Comment'}
              >
                <MessageCircle className="w-4 h-4" />
                <span>{article.comments}</span>
              </button>
              <button 
                onClick={() => onSave(article.id)}
                className={`p-2 rounded-xl transition-colors ${
                  article.saved 
                    ? 'bg-yellow-50 text-yellow-600' 
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
                aria-label={article.saved 
                  ? (language === 'am' ? 'ከምርጫዎች አስወግድ' : 'Remove from favorites')
                  : (language === 'am' ? 'ወደ ምርጫዎች ጨምር' : 'Add to favorites')
                }
              >
                <Bookmark className="w-4 h-4" fill={article.saved ? 'currentColor' : 'none'} />
              </button>
              <button 
                onClick={() => onShare(article)}
                className="p-2 bg-gray-50 text-gray-600 rounded-xl hover:bg-gray-100 transition-colors"
                aria-label={language === 'am' ? 'አጋራ' : 'Share'}
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
            <button className="flex items-center gap-2 text-green-600 hover:text-green-700 font-medium">
              {language === 'am' ? 'ዋናውን መጣጥፍ ያንብቡ' : 'Read original article'} 
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const BusinessNews: React.FC = () => {
  const [language, setLanguage] = useState<Language>('en');
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<NewsArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [itemsPerPage] = useState(6);
  const [savedArticles, setSavedArticles] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<'latest' | 'popular' | 'trending'>('latest');
  
  const observer = useRef<IntersectionObserver | null>(null);
  const lastArticleRef = useCallback((node: HTMLDivElement) => {
    if (isLoading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setPage(prevPage => prevPage + 1);
      }
    });
    if (node) observer.current.observe(node);
  }, [isLoading, hasMore]);

  // Simuler le chargement des données
  useEffect(() => {
    const loadArticles = async () => {
      setIsLoading(true);
      setError(null);
      try {
        
        setArticles(defaultNews);
        setFilteredArticles(defaultNews);
        setHasMore(defaultNews.length > itemsPerPage);
      } catch (err) {
        setError(err instanceof Error ? err.message : 
          language === 'am' ? 'ስህተት ተከስቷል' :
          'An error occurred'
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadArticles();
  }, [language]);

  // Filtrer et trier les articles
  useEffect(() => {
    let filtered = [...articles];

    // Filtre par recherche
    if (searchTerm) {
      filtered = filtered.filter(article =>
        article.title[language].toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.summary[language].toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.content[language].toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtre par catégorie
    if (filterCategory !== 'All') {
      filtered = filtered.filter(article => article.category[language] === filterCategory);
    }

    // Tri
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'latest':
          return new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime();
        case 'popular':
          return b.views - a.views;
        case 'trending':
          return (b.trending ? 1 : 0) - (a.trending ? 1 : 0);
        default:
          return 0;
      }
    });

    // Ajouter l'état "saved"
    filtered = filtered.map(article => ({
      ...article,
      saved: savedArticles.includes(article.id)
    }));

    setFilteredArticles(filtered);
  }, [articles, searchTerm, filterCategory, sortBy, savedArticles, language]);

  // Pagination
  const paginatedArticles = useMemo(() => {
    const start = 0;
    const end = page * itemsPerPage;
    return filteredArticles.slice(start, end);
  }, [filteredArticles, page, itemsPerPage]);

  // Vérifier s'il y a plus d'articles
  useEffect(() => {
    setHasMore(paginatedArticles.length < filteredArticles.length);
  }, [paginatedArticles.length, filteredArticles.length]);

  const trendingArticles = articles.filter(a => a.trending);

  const handleSaveArticle = (id: string) => {
    setSavedArticles(prev =>
      prev.includes(id) ? prev.filter(aId => aId !== id) : [...prev, id]
    );
  };

  const handleShare = (article: NewsArticle) => {
    if (navigator.share) {
      navigator.share({
        title: article.title[language],
        text: article.summary[language],
        url: window.location.href,
      });
    } else {
      // Fallback : copier le lien
      navigator.clipboard.writeText(window.location.href);
      alert(
        language === 'am' ? 'አገናኝ በቅንጥብ ሰሌዳ ላይ ተቀድቷል!' :
        'Link copied to clipboard!'
      );
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setFilterCategory('All');
    setSortBy('latest');
    setPage(1);
  };

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-red-700 mb-2">
            {
             language === 'am' ? 'የመጫን ስህተት' :
             'Loading Error'}
          </h3>
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" /> 
            {
             language === 'am' ? 'እንደገና ሞክር' :
             'Try Again'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header avec stats et sélecteur de langue */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            {
             language === 'am' ? 'የግብርና ዜናዎች' :
             'News & Business'}
          </h1>
          <p className="text-gray-500 mt-1">
            {
             language === 'am' ? 'በዘርፉ አዳዲስ ዜናዎችን ይከታተሉ' :
             'Stay informed with the latest industry news'}
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex items-center gap-3">
          <LanguageSwitcher currentLang={language} onLanguageChange={setLanguage} />
          <div className="bg-green-50 text-green-700 px-4 py-2 rounded-xl text-sm font-medium">
            {filteredArticles.length} {language === 'am' ? 'መጣጥፎች' : 'articles'}
          </div>
          {savedArticles.length > 0 && (
            <div className="bg-yellow-50 text-yellow-700 px-4 py-2 rounded-xl text-sm font-medium">
              {savedArticles.length} {language === 'am' ? 'ምርጫዎች' : 'favorites'}
            </div>
          )}
        </div>
      </div>

      {/* Trending Banner avec micro-interactions */}
      {!isLoading && trendingArticles.length > 0 && (
        <div className="bg-linear-to-r from-green-600 to-emerald-600 rounded-2xl p-6 text-white mb-6 transform transition-all hover:scale-[1.01]">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 animate-pulse" />
            <span className="font-semibold">
              {
               language === 'am' ? 'የአሁኑ ተወዳጆች' :
               'Trending now'}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {trendingArticles.slice(0, 3).map((article, index) => (
              <div 
                key={article.id}
                className="bg-white/10 backdrop-blur rounded-xl p-4 cursor-pointer hover:bg-white/20 transition-all transform hover:-translate-y-1"
                onClick={() => setSelectedArticle(article)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedArticle(article)}
                aria-label={`${language === 'am' ? 'መጣጥፉን ያንብቡ' : 'Read article'}: ${article.title[language]}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs">#{index + 1}</span>
                  <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs">{article.category[language]}</span>
                </div>
                <h3 className="font-medium text-sm line-clamp-2">{article.title[language]}</h3>
                <div className="mt-2 text-xs text-white/70 flex items-center gap-2">
                  <Eye className="w-3 h-3" /> {article.views} {language === 'am' ? 'ተመልካቾች' : 'views'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Barre de filtres avancée */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder={
                          language === 'am' ? 'በዜናዎች ውስጥ ይፈልጉ...' :
                          'Search news...'}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-shadow"
              aria-label={
                         language === 'am' ? 'መጣጥፎችን ይፈልጉ' :
                         'Search articles'}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label={
                           language === 'am' ? 'ፍለጋን አጽዳ' :
                           'Clear search'}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-3 border rounded-xl flex items-center gap-2 transition-all ${
              showFilters || filterCategory !== 'All' || sortBy !== 'latest'
                ? 'bg-green-50 border-green-200 text-green-600'
                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
            aria-expanded={showFilters}
          >
            <Filter className="w-4 h-4" />
            {
             language === 'am' ? 'ማጣሪያዎች' :
             'Filters'}
            {(filterCategory !== 'All' || sortBy !== 'latest') && (
              <span className="w-5 h-5 bg-green-600 text-white rounded-full text-xs flex items-center justify-center">
                {(filterCategory !== 'All' ? 1 : 0) + (sortBy !== 'latest' ? 1 : 0)}
              </span>
            )}
          </button>
        </div>

        {/* Filtres avancés */}
        {showFilters && (
          <div className="bg-gray-50 rounded-xl p-4 animate-fadeIn">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {
                   language === 'am' ? 'ምድብ' :
                   'Category'}
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories[language].map(cat => (
                    <button
                      key={cat}
                      onClick={() => {
                        setFilterCategory(cat);
                        setPage(1);
                      }}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all transform active:scale-95 ${
                        filterCategory === cat 
                          ? 'bg-green-600 text-white shadow-md' 
                          : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                      aria-pressed={filterCategory === cat}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div className="md:w-48">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {
                   language === 'am' ? 'ደርድር በ' :
                   'Sort by'}
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500"
                >
                  <option value="latest">
                    {
                     language === 'am' ? 'አዳዲሶች' :
                     'Latest'}
                  </option>
                  <option value="popular">
                    {
                     language === 'am' ? 'በጣም ተወዳጅ' :
                     'Most popular'}
                  </option>
                  <option value="trending">
                    {
                     language === 'am' ? 'ተወዳጆች' :
                     'Trending'}
                  </option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Grille d'articles */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <NewsCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedArticles.map((article, index) => {
              if (paginatedArticles.length === index + 1) {
                return (
                  <div ref={lastArticleRef} key={article.id}>
                    <NewsCard 
                      article={article}
                      language={language}
                      onClick={() => setSelectedArticle(article)}
                      onSave={handleSaveArticle}
                    />
                  </div>
                );
              }
              return (
                <NewsCard 
                  key={article.id}
                  article={article}
                  language={language}
                  onClick={() => setSelectedArticle(article)}
                  onSave={handleSaveArticle}
                />
              );
            })}
          </div>

          {/* Loader pour la pagination */}
          {isLoading && hasMore && (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600" />
            </div>
          )}

          {/* Message si aucun résultat */}
          {paginatedArticles.length === 0 && (
            <div className="bg-gray-50 rounded-2xl p-12 text-center">
              <Newspaper className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                {
                 language === 'am' ? 'ምንም መጣጥፍ አልተገኘም' :
                 'No articles found'}
              </h3>
              <p className="text-gray-500 mb-6">
                {
                 language === 'am' ? 'ምንም መጣጥፍ ከፍለጋ መስፈርቶችዎ ጋር አይዛመድም።' :
                 'No articles match your search criteria.'}
              </p>
              <button
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
              >
                {
                 language === 'am' ? 'ማጣሪያዎችን ዳግም አስጀምር' :
                 'Reset filters'}
              </button>
            </div>
          )}

          {/* Bouton "Voir plus" pour les écrans sans infinite scroll */}
          {hasMore && !isLoading && (
            <div className="flex justify-center mt-8">
              <button
                onClick={() => setPage(prev => prev + 1)}
                className="px-6 py-3 bg-white border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                {language === 'am' ? 'ተጨማሪ መጣጥፎችን ይመልከቱ' : 'See more articles'} 
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal de l'article */}
      {selectedArticle && (
        <NewsModal
          article={{
            ...selectedArticle,
            saved: savedArticles.includes(selectedArticle.id)
          }}
          language={language}
          onClose={() => setSelectedArticle(null)}
          onSave={handleSaveArticle}
          onShare={handleShare}
        />
      )}
    </div>
  );
};

// Composant NewsCard extrait pour meilleure lisibilité
const NewsCard: React.FC<{
  article: NewsArticle;
  language: Language;
  onClick: () => void;
  onSave: (id: string) => void;
}> = ({ article, language, onClick, onSave }) => {
  const [isHovered, setIsHovered] = useState(false);

  const getLocalizedText = (textObj: { am: string; en: string }) => {
    return textObj[language] || textObj.en;
  };

  const getLocalizedCategory = (categoryObj: { am: string; en: string }) => {
    return categoryObj[language] || categoryObj.en;
  };

  return (
    <div 
      className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all transform hover:-translate-y-1 cursor-pointer group"
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role="article"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
    >
      <div className="h-40 bg-gray-200 relative overflow-hidden">
        <NewsImage 
          src={article.imageUrl} 
          alt={getLocalizedText(article.title)}
          className={`w-full h-full object-cover transition-transform duration-700 ${
            isHovered ? 'scale-110' : 'scale-100'
          }`}
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="px-2 py-1 bg-green-600 text-white text-xs font-medium rounded-full">
            {getLocalizedCategory(article.category)}
          </span>
          {article.trending && (
            <span className="px-2 py-1 bg-orange-500 text-white text-xs font-medium rounded-full flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> 
              {language === 'am' ? 'ተወዳጅ' : 'Trending'}
            </span>
          )}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSave(article.id);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full transition-all transform ${
            article.saved 
              ? 'bg-yellow-500 text-white' 
              : 'bg-white/90 text-gray-600 hover:bg-white'
          } ${isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}
          aria-label={article.saved 
            ? (language === 'am' ? 'ከምርጫዎች አስወግድ' : 'Remove from favorites')
            : (language === 'am' ? 'ወደ ምርጫዎች ጨምር' : 'Add to favorites')
          }
        >
          <Bookmark className="w-4 h-4" fill={article.saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-green-600 transition-colors">
          {getLocalizedText(article.title)}
        </h3>
        <p className="text-sm text-gray-500 mb-3 line-clamp-2">{getLocalizedText(article.summary)}</p>
        <div className="flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center gap-2">
            <Calendar className="w-3 h-3" />
            <time dateTime={article.publishedDate}>
              {new Date(article.publishedDate).toLocaleDateString(
                language === 'am' ? 'am-ET' : 'en-US',
                {
                  day: 'numeric',
                  month: 'short'
                }
              )}
            </time>
            <span className="flex items-center gap-1 ml-2">
              <Clock className="w-3 h-3" />
              {article.readTime}{language === 'am' ? 'ደቂቃ' : 'min'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1" title={`${article.likes} ${language === 'am' ? 'ላይኮች' : 'likes'}`}>
              <ThumbsUp className="w-3 h-3" /> {article.likes}
            </span>
            <span className="flex items-center gap-1" title={`${article.comments} ${language === 'am' ? 'አስተያየቶች' : 'comments'}`}>
              <MessageCircle className="w-3 h-3" /> {article.comments}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessNews;