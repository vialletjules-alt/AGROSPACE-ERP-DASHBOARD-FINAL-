'use client';

import React, { useEffect, useState } from 'react';


import {
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    BarChart3,
    Bell,
    Box,
    CheckCircle2,
    ChevronDown,
    ChevronRight,
    Cloud,
    CloudRain,
    CreditCard,
    Facebook,
    Factory,
    FileText,
    Filter,
    Globe,
    Heart,
    HelpCircle,
    Instagram,
    Linkedin,
    Lock,
    LogIn,
    Mail,
    MapPin,
    Menu,
    Microchip,
    Phone,
    Search,
    Share2,
    ShieldCheck,
    ShoppingCart,
    Sprout,
    Star,
    Sun,
    ThermometerSun,
    Truck,
    Twitter,
    User,
    X,
    Zap
} from 'lucide-react';

/**
 * AGROSPACE ETHIOPIAN MARKETPLACE
 * Version: 3.4.0 - UI Restructure & Processed Products Update
 */

// --- TRANSLATION ENGINE ---

const TRANSLATIONS: Record<string, any> = {
    en: {
        top: { text: 'English', cur: 'ETB (Ethiopian Birr)', phone: '+251 09 0400 3068' },
        search: { placeholder: 'Search for coffee, grains, oilseeds...', btn: 'Search', all: 'All' },
        nav: {
            browse: 'Browse Categories',
            ship: 'Buy a Product',
            mach: 'Machinery & Tools',
            seed: 'Seeds & Fertilizer',
            processed: 'Processed Products',
            biz: 'News',
            shortcuts: 'Market Shortcuts', // NEW
            help: 'Farmer Help Line'
        },
        hero: {
            // shortcuts removed from here
            items: {
                analysis: 'Market Analysis',
                logistics: 'Logistics Hub',
                verify: 'Quality Verification',
                discover: 'Discover New Machines',
                seed: 'Seed Market'
            }
        },
        dash: {
            kyc: 'Verified Business',
            trust: 'Trust Score',
            docs: 'Documents',
            pending: '2 Pending Approval',
            storage: 'Estimated Storage',
            listings: 'Active Listings',
            loc: 'Main Location',
            manage: 'Manage Business',
            logout: 'Logout Account',
            tonnes: 'Tonnes',
            prods: 'Products'
        },
        cat: {
            title: 'Browse Popular Categories',
            sub: 'FOCUS ON YOUR SOURCING',
            view: 'View All Categories'
        },
        market: {
            pulse: 'Live Market Pulse',
            title: 'Real-Time Market',
            title_2: 'Intelligence & Analysis',
            desc: '',
            prices: 'ECX Prices',
            vol: 'Volume 24/25',
            volatility: 'Volatility',
            source: 'Observation Source',
            currency: 'Currency Stability',
            stable: 'Stable',
            change: '1 Year Change'
        },
        prod: {
            title: 'Processed Products',
            verif: 'Verified Local Harvests',
            view: 'View All Products',
            quick: 'QUICK VIEW',
            stock: 'In Stock',
            min: 'Min Order'
        },
        logistics: {
            title: 'Logistics & Fret',
            title_2: 'Command Hub',
            farm: 'Farm Collection Address',
            vol: 'Volume / Weight (Tons)',
            search: 'Search Available Carriers',
            est: 'Estimated Response Time: 2 Hours',
            move: 'Moving Your',
            move_2: 'Harvest,',
            move_3: 'Faster.',
            desc: 'Automated logistics matching between producers and verified transporters.',
            verify_c: 'Verified Carriers',
            load: 'Load Protection'
        },
        tech: {
            scale: 'Scale Your Production',
            title: 'Technology &',
            title_2: 'Innovation Marketplace',
            sub: 'Bridging the gap between raw harvest and processed value',
            explore: 'Explore Catalogue',
            get_info: 'GET INFORMATIONS',
            contact_expert: 'CONTACT AN EXPERT'
        },
        rent: {
            title: 'Heavy Equipment',
            title_2: 'Rental & Sales',
            desc: 'Find used tractors, harvesters, and specialized agri-tools near you.',
            btn: 'Start Searching',
            cond_1: 'Manufacturer Warranty',
            cond_2: 'Certified Parts',
            cond_3: 'Service Guarantee'
        },
        alert: {
            title: 'Priority Fertilizer Purchase 2026',
            sub: 'Secure Your Supply Chain',
            bulletin: 'Emergency Field Bulletins',
            live: 'Live Updates',
            report: 'Report New Outbreak',
            map: 'National Weather Map',
            remediation: 'Remédiation Protocol',
            download: 'Download Handbook',
            discover_geo: 'DISCOVER GEOFENCING',
            discover_tools: 'DISCOVER OUR TOOLS'
        },
        contact: {
            success: 'We have received your message and will contact you as soon as possible.'
        },
        footer: {
            stay: 'Stay Informed',
            sub_text: 'Join 50,000+ agribusiness professionals receiving weekly market pulses.',
            btn: 'Subscribe Pulse',
            priv: 'Privacy Policy',
            terms: 'Terms of Service'
        }
    },
    am: {
        top: { text: 'አማርኛ', cur: 'ETB (የኢትዮጵያ ብር)', phone: '+251 09 0400 3068' },
        search: { placeholder: 'ቡና፣ እህል፣ ቅባት እህሎችን ይፈልጉ...', btn: 'ፈልግ', all: 'ሁሉም' },
        nav: {
            browse: 'ምድቦችን ያስሱ',
            ship: 'ምርት ይግዙ',
            mach: 'ማሽኖች እና መሳሪያዎች',
            seed: 'ዘሮች እና ማዳበሪያ',
            processed: 'የተቀነባበሩ ምርቶች',
            biz: 'ዜና',
            shortcuts: 'የገበያ አማራጮች',
            help: 'የገበሬ እርዳታ መስመር'
        },
        hero: {
            items: {
                analysis: 'የገበያ ትንተና',
                logistics: 'ሎጅስቲክስ',
                verify: 'የጥራት ማረጋገጫ',
                discover: 'አዳዲስ ማሽኖችን ያግኙ',
                seed: 'የዘር ገበያ'
            }
        },
        dash: {
            kyc: 'የተረጋገጠ ንግድ',
            trust: 'የታማኝነት ውጤት',
            docs: 'ሰነዶች',
            pending: '2 ማረጋገጫ የሚጠብቁ',
            storage: 'ግምታዊ ማከማቻ',
            listings: 'ንቁ ምርቶች',
            loc: 'ዋና ቦታ',
            manage: 'ንግድን ያስተዳድሩ',
            logout: 'ውጣ',
            tonnes: 'ቶን',
            prods: 'ምርቶች'
        },
        cat: { title: 'ታዋቂ ምድቦችን ያስሱ', sub: 'ለቢዝነስ የሚሆን ዘርፍ ተኮር አቅርቦት', view: 'ሁሉንም ምድቦች ይመልከቱ' },
        market: {
            pulse: 'የቀጥታ ገበያ',
            title: 'የእውነተኛ ጊዜ',
            title_2: 'የገበያ መረጃ እና ትንታኔ',
            desc: '',
            prices: 'ዋጋዎች',
            vol: 'መጠን',
            volatility: 'ተለዋዋጭነት',
            source: 'የመረጃ ምንጭ',
            currency: 'የምንዛሬ ሁኔታ',
            stable: 'የተረጋጋ',
            change: '24ሰ ለውጥ'
        },
        prod: {
            title: 'የተቀነባበሩ ምርቶች',
            verif: 'የተረጋገጡ ምርቶች',
            view: 'ሁሉንም ምርቶች ይመልከቱ',
            quick: 'በፍጥነት ይመልከቱ',
            stock: 'በመጋዘን አለ',
            min: 'ዝቅተኛ ትዕዛዝ'
        },
        logistics: {
            title: 'ሎጅስቲክስ እና',
            title_2: 'የጭነት መቆጣጠሪያ',
            farm: 'የእርሻ መሰብሰቢያ አድራሻ',
            vol: 'መጠን / ክብደት (ቶን)',
            search: 'ተሽከርካሪዎችን ይፈልጉ',
            est: 'ግምታዊ ምላሽ ጊዜ: 45 ደቂቃዎች',
            move: 'ምርትዎን እያጓጓዙ ነው፣',
            move_2: 'በፍጥነት።',
            move_3: '',
            desc: 'በአምራቾች እና በተረጋገጡ አጓጓዦች መካከል አውቶማቲክ የሎጅስቲክስ ትስስር።',
            verify_c: 'የተረጋገጡ አጓጓዦች',
            load: 'የጭነት ጥበቃ'
        },
        tech: {
            scale: 'ምርትዎን ያሳድጉ',
            title: 'የቴክኖሎጂ እና',
            title_2: 'ፈጠራ ገበያ',
            sub: 'በጥሬ ምርት እና እሴት በተጨመረበት መካከል ያለውን ክፍተት መድፈን',
            explore: 'ካታሎግ ያስሱ',
            get_info: 'መረጃ ያግኙ',
            contact_expert: 'ባለሙያ ያግኙ'
        },
        rent: {
            title: 'ከባድ መሳሪያዎች',
            title_2: 'ኪራይ እና ሽያጭ',
            desc: 'ያገለገሉ ትራክተሮች፣ እና ልዩ የግብርና መሳሪያዎችን በአቅራቢያዎ ያግኙ።',
            btn: 'ፍለጋ ይጀምሩ',
            cond_1: 'የተረጋገጠ ሁኔታ',
            cond_2: 'በሰዓት ኪራይ',
            cond_3: 'የጥገና አገልግሎት'
        },
        alert: {
            title: 'ብሔራዊ የሰብል ቁጥጥር',
            sub: 'ወሳኝ የተባይ ማስጠንቀቂያዎች',
            bulletin: 'የአስቸኳይ ጊዜ መግለጫዎች',
            live: 'የቀጥታ መረጃ',
            report: 'አዲስ ወረርሽኝ ያሳውቁ',
            map: 'የአደጋ ካርታ',
            remediation: 'የመፍትሄ ፕሮቶኮል',
            download: 'መመሪያ አውርድ',
            discover_geo: 'ጂኦፌንሲንግን ያግኙ',
            discover_tools: 'መሳሪያዎቻችንን ያግኙ'
        },
        contact: {
            success: 'መልእክትዎ ደርሶናል፣ በተቻለ ፍጥነት እናግኝዎታለን።'
        },
        footer: {
            stay: 'መረጃ ያግኙ',
            sub_text: 'ሳምንታዊ የገበያ መረጃዎችን የሚያገኙ ከ50,000+ በላይ ባለሙያዎችን ይቀላቀሉ።',
            btn: 'ይመዝገቡ',
            priv: 'የግላዊነት ፖሊሲ',
            terms: 'የአገልግሎት ውል'
        }
    },
    or: {
        top: { text: 'Afaan Oromoo', cur: 'ETB (Qarshii Itoophiyaa)', phone: '+251 09 0400 3068' },
        search: { placeholder: 'Buna, midhaan, sanyii barbaadaa...', btn: 'Barbaadi', all: 'Hunda' },
        nav: {
            browse: 'Kutaalee Gabaa',
            ship: 'Erguuf Qophii',
            mach: 'Maashinoota & Meeshaalee',
            seed: "Sanyii & Xaa'oo",
            processed: "Oomisha Qophaa'e",
            biz: 'Oduu',
            shortcuts: 'Karaa Gabaa',
            help: 'Sarara Gargaarsaa'
        },
        hero: {
            items: {
                analysis: 'Xiinxala Gabaa',
                logistics: 'Lojistikii',
                verify: 'Qulqullina Mirkaneessuu',
                discover: 'Maashinoota Haaraa',
                seed: 'Gabaa Sanyii'
            }
        },
        dash: {
            kyc: "Daldala Mirkanaa'e",
            trust: 'Qabxii Amanamummaa',
            docs: 'Sanadoota',
            pending: 'Eeyyama Eegaa Jira',
            storage: 'Kuusaa Tilmaamame',
            listings: 'Tarreeffama',
            loc: 'Bakka Guddaa',
            manage: 'Daldala Bulchuu',
            logout: "Ba'i",
            tonnes: 'Toonii',
            prods: 'Omisha'
        },
        cat: {
            title: 'Kutaalee Beekamoo',
            sub: 'Maddisiisa daldalaa sekteera irratti xiyyeeffate',
            view: 'Kutaalee Hunda'
        },
        market: {
            pulse: 'Haala Gabaa',
            title: 'Odeeffannoo Gabaa &',
            title_2: 'Xiinxala Yeroo',
            desc: '',
            prices: 'Gatiiyyummaa',
            vol: "Baay'ina",
            volatility: 'Jijjiirama',
            source: 'Madda',
            currency: 'Dhaabbachuu Sharafaa',
            stable: 'Dhaabbataa',
            change: 'Jijjiirama 24s'
        },
        prod: {
            title: "Oomishaalee Qophaa'an",
            verif: "Omisha Mirkanaa'e",
            view: 'Omisha Hunda',
            quick: 'ILAALCHA ARIIFATA',
            stock: 'Kuusaa Keessa',
            min: 'Ajaja Xiqqaa'
        },
        logistics: {
            title: "Wiirtuu To'annoo",
            title_2: "Lojistikii & Fe'umsaa",
            farm: 'Teessoo Walitti Qabamaa',
            vol: "Baay'ina / Ulfaatina",
            search: 'Geejjibaa Barbaadi',
            est: 'Deebii: Daqiiqaa 45',
            move: 'Omisha Keessan',
            move_2: 'Geessaa Jira,',
            move_3: 'Dafnee.',
            desc: 'Walsimsiisa lojistikii oomishuu fi geejjibsiistota gidduutti.',
            verify_c: 'Geejjibsiistota',
            load: "Eegumsa Fe'umsaa"
        },
        tech: {
            scale: 'Omisha Guddisaa',
            title: 'Gabaa Teeknooloojii',
            title_2: '& Kalaqaa',
            sub: 'Adda addummaa oomisha dheedhii fi gatii daballame gidduu jiru dhiphisuu',
            explore: 'Kaataalogii Ilaalaa',
            get_info: 'Odeeffannoo Argadhaa',
            contact_expert: 'Ogeessa Quunnamaa'
        },
        rent: {
            title: 'Meeshaalee Gurguddaa',
            title_2: 'Kireessuu & Gurgurtaa',
            desc: 'Tiraaktara fi meeshaalee qonnaa naannoo keessanitti argadhaa.',
            btn: 'Barbaaduu Jalqabaa',
            cond_1: "Haala Mirkanaa'e",
            cond_2: "Kireessuu Sa'aatiin",
            cond_3: "Suphaa Socho'aa"
        },
        alert: {
            title: "To'annoo Midhaan",
            sub: 'Akeekkachiisa Dhibee',
            bulletin: 'Beeksisa Hatattamaa',
            live: 'Odeeffannoo Haaraa',
            report: 'Dhibee Gabaasaa',
            map: 'Kaartaa Balaa',
            remediation: 'Pirootokoolii',
            download: 'Qajeelfama Buufadhaa',
            discover_geo: 'Geofencing Argadhaa',
            discover_tools: 'Meeshaalee Keenya'
        },
        contact: {
            success: 'Ergaa keessan argannree, dafnee isin quunnamna.'
        },
        footer: {
            stay: 'Odeeffannoo Argadhaa',
            sub_text: 'Ogeeyyii qonnaa 50,000+ odeeffannoo gabaa torbanii argatanitti makamaa.',
            btn: "Mallattoo Galmaa'aa",
            priv: 'Imaammata',
            terms: 'Waliigaltee'
        }
    },
    ti: {
        top: { text: 'ትግርኛ', cur: 'ETB (የኢትዮጵያ ብር)', phone: '+251 09 0400 3068' },
        search: { placeholder: 'ቡን፣ እኽሊ፣ ቅባእ እኽሊ ድለይ...', btn: 'ድለይ', all: 'ኩሉ' },
        nav: {
            browse: 'ምድባት ዞር',
            ship: 'ንሰደድ ድሉw',
            mach: 'ማሽናትን መሳርሒን',
            seed: 'ዘርእን ድኽዒን',
            processed: 'ዝተሰናድኡ ፍርያት',
            biz: 'ዜና',
            shortcuts: 'ናይ ዕዳጋ አማራጺ',
            help: 'ናይ ሓረስቶት ሓገዝ'
        },
        hero: {
            items: {
                analysis: 'ናይ ዕዳጋ ትንተና',
                logistics: 'ሎጂስቲክስ',
                verify: 'ጽሬት ምክትታል',
                discover: 'ሓዳስ ማሽናት ርከብ',
                seed: 'ናይ ዘርኢ ዕዳጋ'
            }
        },
        dash: {
            kyc: 'ዝተረጋገጸ ንግዲ',
            trust: 'ናይ እምነት ነጥቢ',
            docs: 'ሰነዶች',
            pending: '2 ምጽዳቅ ይጽበ',
            storage: 'ግምታዊ መኽዘን',
            listings: 'ንጡፍ ዝርዝር',
            loc: 'ዋና ቦታ',
            manage: 'ንግዲ ኣመሓድር',
            logout: 'ወጻኢ',
            tonnes: 'ቶን',
            prods: 'ምርቶች'
        },
        cat: { title: 'ብምድብ ድለይ', sub: 'ንግዲ ተኮር ቀረብ ንቢዝነስ', view: 'ኩሉ ምድባት ርአ' },
        market: {
            pulse: 'ናይ ቀጥታ ዕዳጋ',
            title: 'ናይ ዕዳጋ ሓበሬታ',
            title_2: 'ን ትንታነን',
            desc: '',
            prices: 'ዋጋታት',
            vol: 'መጠን',
            volatility: 'ተለዋዋጥነት',
            source: 'ምንጪ',
            currency: 'ረጋእ ሸርፊ',
            stable: 'ረጋእ',
            change: '24ሰ ለውጢ'
        },
        prod: {
            title: 'ዝተሰናድኡ ፍርያት',
            verif: 'ዝተረጋገጸ ምህርቲ',
            view: 'ኩሉ ፍርያት ርአ',
            quick: 'ብቅልጡፍ ርአ',
            stock: 'ኣብ መኽዘን ኣሎ',
            min: 'ዝተሓተ ትእዛዝ'
        },
        logistics: {
            title: 'ሎጂስቲክስ ማእከል',
            title_2: 'ን መጓዓዝያን',
            farm: 'ናይ ምእካብ አድራሻ',
            vol: 'መጠን / ክብደት (ቶን)',
            search: 'መጓዓዝያ ድለይ',
            est: 'ግምታዊ ግዜ: 45 ደቃይቅ',
            move: 'ምህርትኻ',
            move_2: 'ነጓዓዓዝ,',
            move_3: 'ብቅልጡፍ።',
            desc: 'ኣብ መንጎ ኣፍረይቲን መጓዓዝቲን ዘሎ ሎጂስቲክስ ምትእስሳር።',
            verify_c: 'ዝተረጋገጹ',
            load: 'ድሕንነት ጽዕነት'
        },
        tech: {
            scale: 'ምህርቲ ኣዕቢ',
            title: 'ቴክኖሎጂ ን',
            title_2: 'ምዕባለን ዕዳጋ',
            sub: 'ጥረ ምህርቲ ናብ ተሰናዲኡ ምቅይያር',
            explore: 'ካታሎግ ርአ',
            get_info: 'ሓበሬታ ርከብ',
            contact_expert: 'ኪኢላ ርከብ'
        },
        rent: {
            title: 'መካይን ኪራይ',
            title_2: 'ን መሸጣን',
            desc: 'ትራክተራት፣ መውቃዕቲን ካልኦት ማሽናትን ድለይ። ወጪ ንምቅናስ።',
            btn: 'ድለይ',
            cond_1: 'ዝተረጋገጸ',
            cond_2: 'ኪራይ ብሰዓት',
            cond_3: 'ጽገና'
        },
        alert: {
            title: 'ቁጽጽር ዘርኢ',
            sub: 'ናይ ሕማም መጠንቀቕታ',
            bulletin: 'ህጹጽ ዜና',
            live: 'ቀጥታ',
            report: 'ሓድሽ ለበዳ',
            map: 'ናይ ሓደጋ ካርታ',
            remediation: 'ፕሮቶኮል',
            download: 'መምርሒ ኣውርድ',
            discover_geo: 'ጂኦፌንሲንግ ርከብ',
            discover_tools: 'መሳርሒታትና ርከብ'
        },
        contact: {
            success: 'መልእኽትኹም በጺሑና ኣሎ፣ ብዝቀልጠፈ ክንረኽበኩም ኢና።'
        },
        footer: {
            stay: 'ሓበሬታ ርኸብ',
            sub_text: 'ሳምንታዊ ዜና ንዝረኽቡ 50,000+ ይቀላቀሉ።',
            btn: 'ምዝገባ',
            priv: 'ግላዊ ፖሊሲ',
            terms: 'ውዕል ኣገልግሎት'
        }
    }
};

// --- TYPES & INTERFACES ---

interface Product {
    id: string;
    name: string;
    grade: string;
    price: number;
    unit: string;
    stock: number;
    origin: string;
    category: string;
    verified: boolean;
    image?: string;
}

interface Category {
    id: string;
    name: string;
    icon: React.ReactNode;
    count: number;
    img: string;
}

interface MarketAlert {
    id: string;
    type: string;
    severity: 'Low' | 'Medium' | 'Critical';
    area: string[];
    message: string;
    date: string;
}

// --- CONSTANTS ---

const BROWSE_IMAGES = {
    coffee: 'https://images.unsplash.com/photo-1552346989-e069318e2035?q=80&w=600&auto=format&fit=crop',
    oilseeds: 'https://images.unsplash.com/photo-1473973266708-87413f423630?q=80&w=600&auto=format&fit=crop',
    pulses: 'https://images.unsplash.com/photo-1594314418659-197e4293f417?q=80&w=600&auto=format&fit=crop',
    grains: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?q=80&w=600&auto=format&fit=crop',
    veg: 'https://images.unsplash.com/photo-1518977822534-7049a61e0c16?q=80&w=600&auto=format&fit=crop',
    fruit: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?q=80&w=600&auto=format&fit=crop',
    herbs: 'https://images.unsplash.com/photo-1532336414038-5178619df336?q=80&w=600&auto=format&fit=crop',
    flour: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600&auto=format&fit=crop'
};

// Updated Hero Image (Tea Field with Workers in Green)
const HERO_TEA_IMG = '/assets/market-hero/image.-fotor-enhance-20251223104521.jpg';

const MAJOR_ETHIOPIAN_PRODUCTS = [
    'Coffee Grade 1',
    'Coffee Grade 2',
    'White Maize',
    'Teff Magna',
    'Teff Red',
    'Wheat',
    'Barley',
    'Sesame Humera',
    'Sesame Wollega',
    'Chickpeas',
    'Lentils',
    'Soybean',
    'Haricot Beans',
    'Sorghum',
    'Faba Beans',
    'Niger Seed',
    'Linseed',
    'Sunflower Seed',
    'Rapeseed',
    'Peanuts',
    'Castor Seeds',
    'Cotton',
    'Avocado',
    'Mango',
    'Banana',
    'Papaya',
    'Orange',
    'Lemon',
    'Lime',
    'Pineapple',
    'Tomato',
    'Onion',
    'Garlic',
    'Potato',
    'Cabbage',
    'Carrot',
    'Pepper',
    'Ginger',
    'Turmeric',
    'Cinnamon',
    'Cardamom',
    'Cloves',
    'Honey',
    'Beeswax',
    'Gum Arabic',
    'Incense',
    'Myrrh',
    'Chat',
    'Enset',
    'Moringa'
];

// --- SUB-COMPONENTS ---

interface TopBarProps {
    lang: string;
    setLang: (lang: string) => void;
    t: any;
}

const TopBar = ({ lang, setLang, t }: TopBarProps) => {
    const getLangClass = (targetLang: string) => {
        const baseClass = 'transition hover:opacity-100';
        const activeClass = 'font-black text-[#4CAF50] underline';
        const inactiveClass = 'opacity-70';

        return lang === targetLang ? `${activeClass} ${baseClass}` : `${inactiveClass} ${baseClass}`;
    };

    return (
        <div className='border-b border-gray-200 bg-white px-6 py-2 text-[11px] text-black'>
            <div className='mx-auto flex max-w-360 items-center justify-between'>
                <div className='flex items-center gap-6'>
                    <div className='group relative z-50 flex cursor-pointer items-center gap-2'>
                        <Globe size={14} className='transition group-hover:text-[#4CAF50]' />
                        <div className='flex gap-3'>
                            <button type='button' onClick={() => setLang('en')} className={getLangClass('en')}>
                                English
                            </button>
                            <button type='button' onClick={() => setLang('am')} className={getLangClass('am')}>
                                አማርኛ
                            </button>
                            <button type='button' onClick={() => setLang('or')} className={getLangClass('or')}>
                                Oromoo
                            </button>
                            <button type='button' onClick={() => setLang('ti')} className={getLangClass('ti')}>
                                ትግርኛ
                            </button>
                        </div>
                    </div>
                    <div className='h-3 w-px bg-gray-200'></div>
                    <div className='flex items-center gap-2 font-bold tracking-widest text-black'>
                        <span>{t.top.cur}</span>
                    </div>
                </div>
                <div className='flex items-center gap-6 font-semibold tracking-tighter uppercase opacity-80 text-black'>
                    <a href='#' className='flex items-center gap-2 transition hover:text-gray-600'>
                        <Phone size={12} className='text-gray-600' /> {t.top.phone}
                    </a>
                </div>
            </div>
        </div>
    );
};

const CategoryCard = ({
    name,
    count,
    unitText,
    img
}: {
    name: string;
    count: number;
    unitText: string;
    img: string;
}) => (
    <div className='group relative flex h-64 transform cursor-pointer flex-col items-center justify-end overflow-hidden rounded-xl border border-gray-200 p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl'>
        <img
            src={img}
            alt={name}
            className='absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110'
        />
        <div className='absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent'></div>
        <div className='relative z-10 text-center'>
            <h4 className='text-xl font-black tracking-tight text-white uppercase'>{name}</h4>
            <p className='mt-1 text-[10px] font-bold text-[#4CAF50] uppercase'>
                {count} {unitText}
            </p>
        </div>
    </div>
);

const ProductItem = ({ product, t, onViewClick }: { product: Product; t: any; onViewClick: () => void }) => (
    <div className='group overflow-hidden rounded-2xl border border-gray-100 bg-white transition-all duration-500 hover:shadow-2xl'>
        <div className='relative flex h-56 items-center justify-center overflow-hidden border-b bg-gray-100'>
            <img
                src={
                    product.image ||
                    'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1000&auto=format&fit=crop'
                }
                alt={product.name}
                className='absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110'
            />
            <div className='absolute top-4 left-4 flex flex-col gap-2'>
                <span className='rounded-md bg-white/90 px-2 py-1 text-[9px] font-black tracking-widest text-gray-800 uppercase shadow-sm backdrop-blur'>
                    {product.category}
                </span>
            </div>
            <div className='absolute top-4 right-4 flex translate-x-12 flex-col gap-2 transition-transform duration-300 group-hover:translate-x-0'>
                <button className='rounded-full bg-white p-2 text-gray-400 shadow-lg transition-colors hover:text-red-500'>
                    <Heart size={16} />
                </button>
                <button className='rounded-full bg-white p-2 text-gray-400 shadow-lg transition-colors hover:text-blue-500'>
                    <Share2 size={16} />
                </button>
            </div>
            <div className='absolute right-0 bottom-0 left-0 translate-y-full bg-linear-to-t from-black/20 to-transparent p-4 transition-transform duration-300 group-hover:translate-y-0'>
                <button
                    onClick={onViewClick}
                    className='w-full rounded-lg bg-white py-2 text-xs font-black text-gray-900 shadow-xl transition hover:bg-[#4CAF50] hover:text-white'>
                    {t.prod.quick}
                </button>
            </div>
        </div>
        <div className='space-y-3 p-5'>
            <div className='flex items-start justify-between'>
                <h4 className='text-lg leading-tight font-black text-gray-800 transition-colors group-hover:text-[#4CAF50]'>
                    {product.name}
                </h4>
                <div className='flex items-center gap-0.5 text-yellow-500'>
                    <Star size={12} fill='currentColor' />
                    <span className='text-[10px] font-bold text-gray-600'>4.9</span>
                </div>
            </div>
            <p className='flex items-center gap-1 text-[10px] font-bold tracking-wider text-gray-400 uppercase'>
                <MapPin size={12} /> {product.origin}
            </p>
            <div className='flex items-end justify-between border-t border-dashed border-gray-200 pt-3'>
                <div className='space-y-0.5'>
                    <p className='text-[10px] leading-none font-black text-gray-400 uppercase'>
                        Price / {product.unit}
                    </p>
                    <div className='flex items-baseline gap-1'>
                        <p className='text-2xl leading-none font-black text-gray-900'>ETB {product.price}</p>
                        <span className='text-xs font-bold text-gray-400'>{product.unit === 'kg' ? '/kg' : ''}</span>
                    </div>
                </div>
                <button className='transform rounded-xl bg-[#1a2e21] p-3 text-white shadow-lg shadow-black/10 transition-all hover:bg-[#4CAF50] active:scale-95'>
                    <ShoppingCart size={20} />
                </button>
            </div>
            <div className='flex items-center justify-between pt-2'>
                <div className='flex items-center gap-2'>
                    <div className='h-1.5 w-1.5 animate-pulse rounded-full bg-green-500'></div>
                    <span className='text-[9px] font-black tracking-tighter text-gray-400 uppercase'>
                        {t.prod.stock}: {product.stock} Units
                    </span>
                </div>
                <span className='text-[9px] font-black tracking-tighter text-[#4CAF50] uppercase'>
                    {t.prod.min}: 50kg
                </span>
            </div>
        </div>
    </div>
);

// --- MAIN MARKETPLACE COMPONENT ---

const AgroMarketplace = () => {
    // State Management
    const [lang, setLang] = useState('en');
    const t = TRANSLATIONS[lang];
    const [searchQuery, setSearchQuery] = useState('');
    const [isScrolled, setIsScrolled] = useState(false);
    const [isCatOpen, setCatOpen] = useState(false);
    const [isShortcutOpen, setShortcutOpen] = useState(false); // NEW for Market Shortcuts
    const [showLogin, setShowLogin] = useState(false);
    const [showDashLogin, setShowDashLogin] = useState(false);
    const [showBubbleHelp, setShowBubbleHelp] = useState(false);
    const [showBubbleAlert, setShowBubbleAlert] = useState(false);

    // New States for Features
    const [marketYear, setMarketYear] = useState(2025);
    const [showReadyToBuyPopup, setShowReadyToBuyPopup] = useState(false);
    const [logisticsProductSearch, setLogisticsProductSearch] = useState('');
    const [logisticsSuggestions, setLogisticsSuggestions] = useState<string[]>([]);
    const [logisticsSelectedProducts, setLogisticsSelectedProducts] = useState<string[]>([]);
    const [showCarrierPopup, setShowCarrierPopup] = useState(false);
    const [showLoadProtectionPopup, setShowLoadProtectionPopup] = useState(false);

    // Contact Form States
    const [contactEmail, setContactEmail] = useState('');
    const [contactMessage, setContactMessage] = useState('');

    // New State for Market Intelligence Tab
    const [marketTab, setMarketTab] = useState<'prices' | 'volume'>('prices');

    // Sticky Header Effect
    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 80);
        window.addEventListener('scroll', handleScroll);

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Function to handle report download
    const handleDownloadReport = () => {
        alert('Generating Full Market Intelligence Report PDF (All Data Compiled)...');
    };

    // Autocomplete Logic for Logistics
    useEffect(() => {
        if (logisticsProductSearch.length >= 2) {
            const matches = MAJOR_ETHIOPIAN_PRODUCTS.filter((p) =>
                p.toLowerCase().includes(logisticsProductSearch.toLowerCase())
            ).slice(0, 5);
            setLogisticsSuggestions(matches);
        } else {
            setLogisticsSuggestions([]);
        }
    }, [logisticsProductSearch]);

    const addLogisticsProduct = (product: string) => {
        if (!logisticsSelectedProducts.includes(product)) {
            setLogisticsSelectedProducts([...logisticsSelectedProducts, product]);
        }
        setLogisticsProductSearch('');
        setLogisticsSuggestions([]);
    };

    const handleContactSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (contactEmail && contactMessage) {
            alert(t.contact.success);
            setContactEmail('');
            setContactMessage('');
        }
    };

    // Data Mockups
    const categories: Category[] = [
        { id: '1', name: 'Coffee', icon: <Sprout />, count: 450, img: BROWSE_IMAGES.coffee },
        { id: '2', name: 'Oilseeds', icon: <Sprout />, count: 230, img: BROWSE_IMAGES.oilseeds },
        { id: '3', name: 'Pulses', icon: <Sprout />, count: 180, img: BROWSE_IMAGES.pulses },
        { id: '4', name: 'Grains', icon: <Sprout />, count: 890, img: BROWSE_IMAGES.grains },
        { id: '5', name: 'Fresh Vegetables', icon: <Sprout />, count: 1200, img: BROWSE_IMAGES.veg },
        { id: '6', name: 'Fruits, Berries & Nuts', icon: <Sprout />, count: 540, img: BROWSE_IMAGES.fruit },
        { id: '7', name: 'Herbs & Spices', icon: <Sprout />, count: 320, img: BROWSE_IMAGES.herbs },
        { id: '8', name: 'Flour & Baking', icon: <Sprout />, count: 210, img: BROWSE_IMAGES.flour }
    ];

    const products: Product[] = [
        {
            id: 'p1',
            name: 'Ethiopian Black Seed Oil (Nigella)',
            grade: 'Cold Pressed',
            price: 4500,
            unit: 'Liter',
            stock: 85,
            origin: 'Bale',
            category: 'OILSEEDS',
            verified: true,
            image: 'https://images.unsplash.com/photo-1627533636127-142279766952?q=80&w=600'
        },
        {
            id: 'p2',
            name: 'Oromia Niger Oil',
            grade: 'Processed',
            price: 850,
            unit: 'Liter',
            stock: 85,
            origin: 'Oromia',
            category: 'OILSEEDS',
            verified: true,
            image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=600'
        },
        {
            id: 'p3',
            name: 'Gojjam White Honey',
            grade: 'Premium Jar',
            price: 12500,
            unit: 'Quintal',
            stock: 240,
            origin: 'Gojjam',
            category: 'HONEY',
            verified: true,
            image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?q=80&w=600'
        },
        {
            id: 'p4',
            name: 'Shola Pasteurized Milk',
            grade: 'Dairy',
            price: 150,
            unit: 'Liter',
            stock: 500,
            origin: 'Addis Ababa',
            category: 'DAIRY',
            verified: true,
            image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?q=80&w=600'
        }
    ];

    const marketAlerts: MarketAlert[] = [
        {
            id: 'a1',
            type: 'Pest Control',
            severity: 'Critical',
            area: ['Jimma', 'Kaffa'],
            message: 'Coffee Rust detected in the South-Western zones.',
            date: '2026-01-02'
        },
        {
            id: 'a2',
            type: 'Price Surge',
            severity: 'Medium',
            area: ['Addis Market'],
            message: 'Teff prices increased by 5.2% this morning.',
            date: '2026-01-02'
        }
    ];

    return (
        <div className='flex min-h-screen flex-col bg-[#f8fafc] font-sans text-slate-900 selection:bg-[#4CAF50] selection:text-white'>
            {/* 1. HEADER & NAVIGATION */}
            <TopBar lang={lang} setLang={setLang} t={t} />
            <header
                className={`sticky top-0 z-100 flex items-center justify-center transition-all duration-500 ${
                    isScrolled ? 'h-15 bg-white shadow-2xl' : 'h-22 bg-white'
                }`}>
                {!isScrolled && (
                    <div className='animate-in fade-in zoom-in-95 duration-500 rounded-full border border-gray-200 bg-white px-20 py-4 shadow-lg'>
                        <span className='text-lg font-black tracking-widest text-gray-900 uppercase'>
                            Access to the Market Place
                        </span>
                    </div>
                )}
            </header>

            {/* HERO SECTION - EDGE TO EDGE */}
            <section className='relative h-150 overflow-hidden border-b bg-white'>
                <div className='absolute inset-0 flex items-center justify-center bg-gray-900'>
                    <img
                        src={HERO_TEA_IMG}
                        className='absolute inset-0 h-full w-full object-cover opacity-90'
                        alt='Tea field with workers in green'
                    />
                    <div className='absolute inset-0 bg-black/30'></div>
                    <div className='relative z-10 w-full space-y-6 px-20 text-center'>
                        <h2 className='text-center text-7xl leading-tight font-black tracking-tighter text-white uppercase drop-shadow-2xl'>
                            SMART SOURCING <br />
                            TRANSPARENT TRADE <br />
                            THE FUTURE OF FARMING
                        </h2>
                    </div>
                </div>
            </section>

            {/* 2. SYSTÈME DE PROFILS SÉCURISÉS (KYC) - Overlay Dashboard Mode */}
            <section className='border-b bg-[#f1f5f9] py-12'>
                <div className='mx-auto max-w-360 px-6'>
                    <div className='flex items-center gap-12 rounded-[2.5rem] border border-white bg-white p-10 shadow-2xl shadow-slate-200'>
                        <div className='w-1/3 space-y-6'>
                            <div className='flex items-center gap-4'>
                                <div className='h-20 w-20 rounded-full bg-linear-to-tr from-[#4CAF50] to-[#81C784] p-1 shadow-xl'>
                                    <div className='flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white'>
                                        <User size={40} className='text-slate-300' />
                                    </div>
                                </div>
                                <div>
                                    <h3 className='text-2xl font-black tracking-tighter text-slate-800'>
                                        Holata Farmers Coop
                                    </h3>
                                    <p className='flex items-center gap-1 text-xs font-bold tracking-widest text-blue-600 uppercase'>
                                        <CheckCircle2 size={14} /> {t.dash.kyc}
                                    </p>
                                </div>
                            </div>
                            <div className='space-y-4'>
                                <div className='flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-4'>
                                    <div className='flex flex-col'>
                                        <div className='flex items-center gap-3'>
                                            <ShieldCheck className='text-[#4CAF50]' />
                                            <span className='text-sm font-black text-slate-700 uppercase'>
                                                {t.dash.trust}
                                            </span>
                                        </div>
                                        <span className='mt-1 text-[10px] font-bold text-gray-400 italic'>
                                            (calculer en fonction du remplissage du profile)
                                        </span>
                                    </div>
                                    <span className='rounded-full bg-[#4CAF50] px-3 py-1 text-xs font-black text-white shadow-lg shadow-[#4CAF50]/20'>
                                        98%
                                    </span>
                                </div>
                                <div className='flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-4'>
                                    <div className='flex flex-col'>
                                        <div className='flex items-center gap-3 text-sm font-black tracking-tighter text-slate-700 uppercase'>
                                            <FileText className='text-blue-500' /> {t.dash.docs}
                                        </div>
                                        <span className='mt-1 text-[10px] font-bold text-gray-400 italic'>
                                            (fournir pour un meilleur Trust Score)
                                        </span>
                                    </div>
                                    <span className='text-[10px] font-bold text-slate-400'>{t.dash.pending}</span>
                                </div>
                            </div>
                        </div>

                        <div className='grid flex-1 grid-cols-3 gap-6'>
                            {[
                                {
                                    label: t.dash.storage,
                                    value: '150/200',
                                    unit: t.dash.tonnes,
                                    icon: <Box className='text-orange-500' />,
                                    color: 'orange'
                                },
                                {
                                    label: t.dash.listings,
                                    value: '24',
                                    unit: t.dash.prods,
                                    icon: <ShoppingCart className='text-blue-500' />,
                                    color: 'blue'
                                },
                                {
                                    label: t.dash.loc,
                                    value: 'Addis Oromia',
                                    unit: '',
                                    icon: <MapPin className='text-red-500' />,
                                    color: 'red'
                                }
                            ].map((stat, i) => (
                                <div
                                    key={i}
                                    className='group rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-xl'>
                                    <div
                                        className={`bg-opacity-10 mb-4 flex h-12 w-12 items-center justify-center rounded-2xl transition-transform group-hover:scale-110 ${stat.color === 'orange' ? 'bg-orange-500' : stat.color === 'blue' ? 'bg-blue-500' : 'bg-red-500'}`}>
                                        {stat.icon}
                                    </div>
                                    <p className='mb-1 text-[10px] font-black tracking-widest text-slate-400 uppercase'>
                                        {stat.label}
                                    </p>
                                    <p className='text-xl font-[1000] tracking-tighter text-slate-800'>
                                        {stat.value} {stat.unit}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className='flex w-1/4 flex-col justify-center'>
                            <button
                                onClick={() => setShowDashLogin(!showDashLogin)}
                                className='group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-white py-4 text-xs font-black tracking-widest text-[#1a2e21] uppercase shadow-[0_0_20px_#4CAF50] transition-all hover:scale-105 hover:shadow-[0_0_40px_#4CAF50] active:scale-95'>
                                <LogIn size={18} className='transition group-hover:translate-x-1' />
                                ACCOUNT LOGIN
                                {showDashLogin && (
                                    <div className='animate-in fade-in slide-in-from-top-2 absolute top-full right-0 left-0 z-50 mt-2 rounded-xl border border-green-100 bg-white p-4 shadow-2xl'>
                                        <p className='mb-2 text-[10px] tracking-normal text-gray-500 normal-case'>
                                            Select Account Type:
                                        </p>
                                        <a
                                            href='#login'
                                            className='mb-2 block rounded-lg bg-[#1a2e21] p-2 text-center text-white hover:bg-[#4CAF50]'>
                                            Producer
                                        </a>
                                        <a
                                            href='#login'
                                            className='block rounded-lg bg-gray-100 p-2 text-center text-gray-900 hover:bg-[#4CAF50] hover:text-white'>
                                            Buyer
                                        </a>
                                    </div>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* BROWSE POPULAR CATEGORIES */}
            <section className='bg-white py-20' id='browse-section'>
                <div className='mx-auto max-w-360 px-6'>
                    <div className='mb-12 flex items-end justify-between'>
                        <div>
                            <h2 className='text-4xl leading-none font-[1000] tracking-tighter text-[#1a2e21] uppercase'>
                                {t.cat.title}
                            </h2>
                            <p className='mt-2 text-xs font-bold tracking-[0.3em] text-gray-400 uppercase'>
                                {t.cat.sub}
                            </p>
                        </div>
                        <a
                            href='/browse-categories'
                            className='border-b-2 border-[#4CAF50] pb-1 text-xs font-black text-[#4CAF50] uppercase transition-transform hover:translate-x-2'>
                            {t.cat.view}
                        </a>
                    </div>
                    <div className='grid grid-cols-4 gap-8'>
                        {categories.map((cat) => (
                            <CategoryCard
                                key={cat.id}
                                name={cat.name}
                                count={cat.count}
                                unitText={t.dash.prods}
                                img={cat.img}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* 3. ANALYSEUR DE PRIX & MARKET INTELLIGENCE */}
            <section className='relative overflow-hidden bg-[#1a2e21] py-20 text-white'>
                <div className='absolute top-0 right-0 h-full w-1/2 translate-x-32 skew-x-12 bg-[#4CAF50] opacity-10'></div>
                <div className='relative z-10 mx-auto grid max-w-360 grid-cols-12 items-center gap-16 px-6'>
                    <div className='col-span-5 space-y-8'>
                        <div className='inline-flex items-center gap-2 rounded-full bg-[#4CAF50] px-4 py-2 text-[10px] font-black tracking-widest uppercase shadow-xl shadow-[#4CAF50]/20'>
                            <Zap size={14} fill='white' /> {t.market.pulse}
                        </div>
                        <h2 className='text-5xl leading-[0.9] font-[1000] tracking-tighter uppercase'>
                            {t.market.title} <br />
                            {t.market.title_2}
                        </h2>
                        <div className='space-y-4'>
                            {[
                                {
                                    label: 'Local Average Sale Price',
                                    value: '1,450 ETB',
                                    change: '+3.5%',
                                    source: 'Addis Market',
                                    date: '01/01/2026'
                                },
                                {
                                    label: 'Market Benchmark',
                                    value: '800 ETB',
                                    change: '+62.5%',
                                    source: 'State Bureau',
                                    date: ''
                                }
                            ].map((price, i) => (
                                <div
                                    key={i}
                                    className='group flex items-center justify-between rounded-4xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10'>
                                    <div>
                                        <p className='mb-1 text-[10px] font-black tracking-[0.2em] uppercase opacity-40'>
                                            {price.label}
                                        </p>
                                        <div className='flex items-baseline gap-2'>
                                            <h5 className='text-3xl font-[1000] tracking-tighter'>{price.value}</h5>
                                            {price.date && (
                                                <span className='text-[10px] font-bold text-[#4CAF50]'>
                                                    {price.date}
                                                </span>
                                            )}
                                        </div>
                                        <p className='mt-1 text-[10px] font-bold text-white/30 uppercase'>
                                            Source: {price.source}
                                        </p>
                                    </div>
                                    <div
                                        className={`flex flex-col items-end ${price.change.startsWith('+') ? 'text-[#4CAF50]' : 'text-red-400'}`}>
                                        <div className='flex items-center gap-1 text-xl font-black'>
                                            {price.change.startsWith('+') ? (
                                                <ArrowUpRight strokeWidth={3} />
                                            ) : (
                                                <ArrowDownRight strokeWidth={3} />
                                            )}
                                            {price.change}
                                        </div>
                                        <span className='text-[10px] font-black tracking-widest uppercase opacity-40'>
                                            {t.market.change}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        {/* Slider Temporel */}
                        <div className='space-y-2 pt-4'>
                            <label className='text-[10px] font-black tracking-widest uppercase opacity-60'>
                                Yearly Analysis: {marketYear}
                            </label>
                            <input
                                type='range'
                                min='2020'
                                max='2026'
                                value={marketYear}
                                onChange={(e) => setMarketYear(parseInt(e.target.value))}
                                className='h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-700 accent-[#4CAF50]'
                            />
                            <div className='flex justify-between text-[9px] font-bold opacity-40'>
                                <span>2020</span>
                                <span>2026</span>
                            </div>
                        </div>
                    </div>
                    <div className='col-span-7 space-y-8'>
                        <div className='group relative flex h-150 flex-col rounded-[3rem] border border-white/10 bg-white/5 p-10 shadow-[20px_20px_60px_#16261b,-20px_-20px_60px_#1e3627] backdrop-blur'>
                            <div className='mb-10 flex items-center justify-between'>
                                <div className='flex gap-4'>
                                    <button
                                        onClick={() => setMarketTab('prices')}
                                        className={`rounded-full px-5 py-2 text-xs font-black uppercase transition ${marketTab === 'prices' ? 'bg-[#4CAF50] shadow-[inset_2px_2px_5px_rgba(0,0,0,0.2)]' : 'bg-white/10 hover:bg-white/20'}`}>
                                        {t.market.prices}
                                    </button>
                                    <button
                                        onClick={() => setMarketTab('volume')}
                                        className={`rounded-full px-5 py-2 text-xs font-black uppercase transition ${marketTab === 'volume' ? 'bg-[#4CAF50] shadow-[inset_2px_2px_5px_rgba(0,0,0,0.2)]' : 'bg-white/10 hover:bg-white/20'}`}>
                                        {t.market.vol}
                                    </button>
                                </div>
                                <div className='flex gap-2'>
                                    <div className='h-3 w-3 rounded-full bg-red-500'></div>
                                    <div className='h-3 w-3 rounded-full bg-yellow-500'></div>
                                    <div className='h-3 w-3 rounded-full bg-green-500'></div>
                                </div>
                            </div>
                            <div className='relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-4xl border-2 border-dashed border-white/10 p-6 pt-16'>
                                <div className='absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-size-[40px_40px]'></div>
                                {marketTab === 'prices' ? (
                                    <div className='no-scrollbar mask-gradient-bottom z-10 h-full w-full overflow-y-auto'>
                                        <table className='w-full text-left text-sm text-white'>
                                            <thead className='sticky top-0 border-b border-white/20 bg-[#1a2e21]/90 backdrop-blur'>
                                                <tr>
                                                    <th className='py-2 font-black uppercase opacity-60'>Commodity</th>
                                                    <th className='py-2 font-black uppercase opacity-60'>Grade</th>
                                                    <th className='py-2 text-right font-black uppercase opacity-60'>
                                                        ECX Price (ETB/Q)
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {[
                                                    { name: 'Coffee', grade: 'Grade 1', price: '12,500' },
                                                    { name: 'Sesame', grade: 'Whitish', price: '9,200' },
                                                    { name: 'Teff', grade: 'Magna', price: '8,500' },
                                                    { name: 'Wheat', grade: 'Grade 2', price: '5,400' },
                                                    { name: 'Maize', grade: 'White', price: '3,800' },
                                                    { name: 'Kidney Beans', grade: 'Red', price: '4,100' },
                                                    { name: 'Soybean', grade: 'Grade 3', price: '3,500' },
                                                    { name: 'Chickpeas', grade: 'Desi', price: '6,200' },
                                                    { name: 'Sorghum', grade: 'Yellow', price: '4,600' },
                                                    { name: 'Barley', grade: 'Malt', price: '5,100' }
                                                ].map((item, idx) => (
                                                    <tr
                                                        key={idx}
                                                        className='border-b border-white/5 transition last:border-0 hover:bg-white/5'>
                                                        <td className='py-3 font-bold'>{item.name}</td>
                                                        <td className='py-3 font-medium opacity-70'>{item.grade}</td>
                                                        <td className='py-3 text-right font-black text-[#4CAF50]'>
                                                            {item.price}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className='z-10 flex w-full flex-1 items-end justify-between gap-2 px-4 pb-4'>
                                        {[450, 320, 890, 600, 750, 400, 300, 520, 610, 480].map((vol, i) => (
                                            <div
                                                key={i}
                                                className='group relative flex h-full w-full flex-col justify-end'>
                                                <div className='absolute bottom-full left-1/2 z-50 mb-2 hidden -translate-x-1/2 rounded bg-black p-2 text-[10px] whitespace-nowrap text-white group-hover:block'>
                                                    <p className='font-bold'>
                                                        {
                                                            [
                                                                'Coffee',
                                                                'Sesame',
                                                                'Teff',
                                                                'Wheat',
                                                                'Maize',
                                                                'Kidney',
                                                                'Soy',
                                                                'Chick',
                                                                'Sorg',
                                                                'Barley'
                                                            ][i]
                                                        }
                                                    </p>
                                                    <p>Vol: {vol}T</p>
                                                    <p>Date: {marketYear}-01</p>
                                                    <p className='text-gray-400'>Source: ECX</p>
                                                </div>
                                                <div
                                                    className='w-full rounded-t-sm border border-white/20 bg-[#4CAF50] shadow-[0_0_20px_#4CAF50] transition-all duration-500 hover:bg-[#66BB6A]'
                                                    style={{ height: `${(vol / 1000) * 100}%` }}></div>
                                                <span className='mt-2 w-full truncate text-center text-[9px] font-bold text-white/50'>
                                                    {
                                                        [
                                                            'Coffee',
                                                            'Sesame',
                                                            'Teff',
                                                            'Wheat',
                                                            'Maize',
                                                            'Kidney',
                                                            'Soy',
                                                            'Chick',
                                                            'Sorg',
                                                            'Barley'
                                                        ][i]
                                                    }
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. PROCESSED PRODUCTS (Renamed & Data Changed) */}
            <section className='relative bg-white py-24'>
                {/* POPUP FOR READY TO BUY */}
                {showReadyToBuyPopup && (
                    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm'>
                        <div className='relative w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl'>
                            <button
                                onClick={() => setShowReadyToBuyPopup(false)}
                                className='absolute top-4 right-4 rounded-full bg-gray-100 p-2 transition hover:bg-red-500 hover:text-white'>
                                <X size={20} />
                            </button>
                            <h3 className='mb-2 text-3xl font-[1000] text-[#1a2e21]'>READY TO BUY</h3>
                            <p className='mb-6 text-gray-500'>
                                Direct access to verified producer stocks available for immediate purchase.
                            </p>
                            <div className='grid grid-cols-2 gap-4'>
                                <a
                                    href='/ready-to-buy'
                                    className='block rounded-xl border border-green-100 bg-green-50 p-4 text-left font-bold text-[#4CAF50] hover:bg-green-100'>
                                    Browse Bulk Listings
                                </a>
                                <a
                                    href='#contact-us'
                                    onClick={() => setShowReadyToBuyPopup(false)}
                                    className='block rounded-xl border border-green-100 bg-green-50 p-4 text-left font-bold text-[#4CAF50] hover:bg-green-100'>
                                    Request Specific Quote
                                </a>
                            </div>
                        </div>
                    </div>
                )}

                <div className='mx-auto max-w-360 px-6'>
                    <div className='mb-16 flex items-end justify-between'>
                        <div className='space-y-2'>
                            <a href='/processed-products'>
                                <h2 className='cursor-pointer text-5xl font-[1000] tracking-tighter text-[#1a2e21] uppercase hover:text-[#4CAF50]'>
                                    {t.prod.title}
                                </h2>
                            </a>
                            <div className='flex items-center gap-4'>
                                <div className='h-1 w-20 bg-[#4CAF50]'></div>
                                <p className='text-[10px] font-bold tracking-[0.5em] text-gray-400 uppercase'>
                                    {t.prod.verif}
                                </p>
                            </div>
                        </div>
                        <div className='flex gap-4'>
                            <button className='group flex h-12 w-12 items-center justify-center rounded-full border border-gray-200 transition hover:bg-[#4CAF50] hover:text-white'>
                                <ArrowDownRight className='rotate-45 transition-transform group-hover:rotate-0' />
                            </button>
                            <a
                                href='/processed-products'
                                className='flex items-center justify-center rounded-2xl bg-slate-900 px-8 py-4 text-xs font-black tracking-widest text-white uppercase shadow-xl transition hover:bg-[#4CAF50]'>
                                {t.prod.view}
                            </a>
                        </div>
                    </div>
                    <div className='grid grid-cols-4 gap-10'>
                        {products.map((product) => (
                            <ProductItem
                                key={product.id}
                                product={product}
                                t={t}
                                onViewClick={() => setShowReadyToBuyPopup(true)}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* 5. HUB LOGISTIQUE & FRET */}
            <section className='relative overflow-hidden border-y bg-[#f8fafc] py-32'>
                <div className='absolute top-0 left-0 h-20 w-full bg-linear-to-b from-white to-transparent'></div>
                <div className='mx-auto grid max-w-360 grid-cols-12 items-center gap-16 px-6'>
                    <div className='relative col-span-6'>
                        <div className='absolute -top-32 -left-32 h-96 w-96 rounded-full bg-blue-500/5 blur-[100px]'></div>
                        <div className='relative z-10 space-y-10 rounded-[3rem] border border-white bg-white p-12 shadow-2xl shadow-blue-900/10'>
                            <div className='flex items-center justify-between'>
                                <h3 className='text-3xl leading-none font-[1000] tracking-tighter text-[#1a2e21] uppercase'>
                                    {t.logistics.title} <br />
                                    {t.logistics.title_2}
                                </h3>
                                <div className='rounded-2xl bg-blue-50 p-4 text-blue-600 shadow-inner'>
                                    <Truck size={32} />
                                </div>
                            </div>
                            <div className='space-y-6'>
                                <div className='grid grid-cols-2 gap-6'>
                                    <div className='space-y-2'>
                                        <label className='ml-1 text-[10px] font-black tracking-widest text-gray-400 uppercase'>
                                            {t.logistics.farm}
                                        </label>
                                        <div className='group flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 ring-blue-500/20 transition focus-within:ring-2'>
                                            <MapPin size={20} className='text-red-500' />
                                            <input
                                                type='text'
                                                placeholder='GPS Point or Village'
                                                className='w-full bg-transparent text-sm font-bold outline-none placeholder:text-gray-300'
                                            />
                                        </div>
                                    </div>
                                    <div className='space-y-2'>
                                        <label className='ml-1 text-[10px] font-black tracking-widest text-gray-400 uppercase'>
                                            {t.logistics.vol}
                                        </label>
                                        <div className='flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 ring-blue-500/20 transition focus-within:ring-2'>
                                            <ShoppingCart size={20} className='text-gray-400' />
                                            <input
                                                type='number'
                                                placeholder='Estimated Tonnage'
                                                className='w-full bg-transparent text-sm font-bold outline-none placeholder:text-gray-300'
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className='relative space-y-2'>
                                    <label className='ml-1 text-[10px] font-black tracking-widest text-gray-400 uppercase'>
                                        Commodity Type (Add multiple)
                                    </label>
                                    <div className='flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 ring-blue-500/20 transition focus-within:ring-2'>
                                        <Sprout size={20} className='text-[#4CAF50]' />
                                        <input
                                            type='text'
                                            placeholder='Type product (e.g. Co...)'
                                            className='w-full bg-transparent text-sm font-bold outline-none placeholder:text-gray-300'
                                            value={logisticsProductSearch}
                                            onChange={(e) => setLogisticsProductSearch(e.target.value)}
                                        />
                                    </div>
                                    {logisticsSuggestions.length > 0 && (
                                        <div className='absolute top-full left-0 z-50 mt-1 w-full overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xl'>
                                            {logisticsSuggestions.map((s, idx) => (
                                                <div
                                                    key={idx}
                                                    className='cursor-pointer p-3 text-sm font-bold hover:bg-gray-50'
                                                    onClick={() => addLogisticsProduct(s)}>
                                                    {s}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <div className='mt-2 flex flex-wrap gap-2'>
                                        {logisticsSelectedProducts.map((p, idx) => (
                                            <span
                                                key={idx}
                                                className='flex items-center gap-1 rounded-md bg-blue-100 px-2 py-1 text-[10px] font-black text-blue-700 uppercase'>
                                                {p}{' '}
                                                <X
                                                    size={10}
                                                    className='cursor-pointer'
                                                    onClick={() =>
                                                        setLogisticsSelectedProducts((prev) =>
                                                            prev.filter((item) => item !== p)
                                                        )
                                                    }
                                                />
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className='flex flex-col gap-4 border-t border-dashed pt-6'>
                                <a href='#logistics-page-filtered' className='block'>
                                    <button className='w-full rounded-2xl bg-blue-600 py-5 text-sm font-black tracking-widest text-white uppercase shadow-2xl shadow-blue-600/30 transition hover:bg-blue-700 active:scale-95'>
                                        {t.logistics.search}
                                    </button>
                                </a>
                                <div className='flex items-center justify-center gap-2'>
                                    <div className='h-2 w-2 animate-pulse rounded-full bg-green-500'></div>
                                    <p className='text-[10px] font-black tracking-[0.2em] text-gray-400 uppercase'>
                                        {t.logistics.est}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='col-span-6 space-y-10'>
                        <h2 className='text-6xl leading-[0.85] font-[1000] tracking-tighter text-[#1a2e21] uppercase'>
                            {t.logistics.move} <br />
                            {t.logistics.move_2} <span className='text-blue-600'>{t.logistics.move_3}</span>
                        </h2>
                        <p className='max-w-lg text-lg leading-relaxed font-medium text-gray-500'>{t.logistics.desc}</p>
                        <div className='relative grid grid-cols-2 gap-8 pt-6'>
                            {showCarrierPopup && (
                                <div className='animate-in fade-in zoom-in absolute top-0 left-0 z-50 h-full w-full rounded-3xl border border-blue-100 bg-white p-6 shadow-2xl'>
                                    <div className='mb-4 flex items-center justify-between'>
                                        <h5 className='font-black text-blue-800'>Verified Carriers List</h5>
                                        <X
                                            size={16}
                                            className='cursor-pointer'
                                            onClick={() => setShowCarrierPopup(false)}
                                        />
                                    </div>
                                    <ul className='space-y-2 text-xs text-gray-600'>
                                        <li>• EthioTransport (Grade A)</li>
                                        <li>• Oromia Logistics (Grade A)</li>
                                        <li>• Blue Nile Fret (Grade B)</li>
                                    </ul>
                                </div>
                            )}
                            {showLoadProtectionPopup && (
                                <div className='animate-in fade-in zoom-in absolute top-0 left-1/2 z-50 h-full w-full rounded-3xl border border-[#4CAF50] bg-white p-6 shadow-2xl'>
                                    <div className='mb-4 flex items-center justify-between'>
                                        <h5 className='font-black text-[#4CAF50]'>Insurance Coverage</h5>
                                        <X
                                            size={16}
                                            className='cursor-pointer'
                                            onClick={() => setShowLoadProtectionPopup(false)}
                                        />
                                    </div>
                                    <p className='text-xs text-gray-600'>
                                        Full protection against theft, damage, and spoilage during transit.
                                    </p>
                                </div>
                            )}
                            <div
                                onClick={() => setShowCarrierPopup(true)}
                                className='cursor-pointer space-y-3 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition hover:shadow-md'>
                                <div className='w-fit rounded-xl bg-blue-50 p-3 text-blue-600'>
                                    <CheckCircle2 />
                                </div>
                                <h5 className='text-sm font-black tracking-widest text-slate-800 uppercase'>
                                    {t.logistics.verify_c}
                                </h5>
                                <p className='text-xs font-medium text-gray-400'>
                                    Click to view verified driver standards.
                                </p>
                            </div>
                            <div
                                onClick={() => setShowLoadProtectionPopup(true)}
                                className='cursor-pointer space-y-3 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition hover:shadow-md'>
                                <div className='w-fit rounded-xl bg-[#4CAF50]/10 p-3 text-[#4CAF50]'>
                                    <ShieldCheck />
                                </div>
                                <h5 className='text-sm font-black tracking-widest text-slate-800 uppercase'>
                                    {t.logistics.load}
                                </h5>
                                <p className='text-xs font-medium text-gray-400'>
                                    Click to view insurance policy details.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 6. MARCHÉ DES TECHNOLOGIES & TRANSFORMATION */}
            <section className='relative overflow-hidden bg-white py-32'>
                <div className='mx-auto flex max-w-360 flex-col items-center px-6'>
                    <div className='mb-20 max-w-2xl space-y-4 text-center'>
                        <span className='rounded-full bg-blue-100 px-6 py-2 text-[10px] font-black tracking-[0.5em] text-blue-600 uppercase shadow-sm'>
                            {t.tech.scale}
                        </span>
                        <h2 className='text-6xl font-[1000] tracking-tighter text-[#1a2e21] uppercase'>
                            {t.tech.title} <br />
                            {t.tech.title_2}
                        </h2>
                        <p className='text-xs font-bold tracking-widest text-gray-400 uppercase'>{t.tech.sub}</p>
                    </div>
                    <div className='grid w-full grid-cols-3 gap-10'>
                        {/* 1. Processing Machines */}
                        <a
                            href='/machinery-tools'
                            className='group flex h-full flex-col rounded-4xl bg-[#f0f0f3] p-12 shadow-[20px_20px_60px_#bebebe,-20px_-20px_60px_#ffffff] transition-all duration-500 hover:bg-[#e0e0e3]'>
                            <div className='mb-8 w-fit rounded-4xl bg-[#f0f0f3] p-6 text-blue-600 shadow-[inset_5px_5px_10px_#bebebe,inset_-5px_-5px_10px_#ffffff] transition-colors group-hover:text-blue-500'>
                                <Factory size={40} />
                            </div>
                            <h4 className='mb-4 text-3xl font-[1000] tracking-tighter text-slate-800 uppercase'>
                                Processing Machines
                            </h4>
                            <p className='mb-10 leading-relaxed font-medium text-slate-500'>
                                Dépulpeuses de café, Grain Mills, Cold Storage Units.
                            </p>
                            <div className='mb-12 space-y-4'>
                                <div className='flex items-center gap-3'>
                                    <div className='h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_5px_blue]'></div>
                                    <span className='text-[10px] font-black tracking-widest text-slate-600 uppercase opacity-60'>
                                        Hourly Capacity: 500kg+
                                    </span>
                                </div>
                                <div className='flex items-center gap-3'>
                                    <div className='h-2 w-2 rounded-full bg-orange-500 shadow-[0_0_5px_orange]'></div>
                                    <span className='text-[10px] font-black tracking-widest text-slate-600 uppercase opacity-60'>
                                        Energy: Solar / Hybrid
                                    </span>
                                </div>
                            </div>
                            <button className='mt-auto w-full rounded-2xl bg-[#f0f0f3] py-4 text-xs font-[1000] tracking-[0.2em] text-[#1a2e21] uppercase shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] transition-all active:shadow-[inset_5px_5px_10px_#bebebe,inset_-5px_-5px_10px_#ffffff]'>
                                {t.tech.explore}
                            </button>
                        </a>

                        {/* 2. Technical Resources (Renamed & Relinked) */}
                        <div className='group flex h-full flex-col rounded-4xl bg-[#f0f0f3] p-12 shadow-[20px_20px_60px_#bebebe,-20px_-20px_60px_#ffffff] transition-all duration-500 hover:bg-[#e0e0e3]'>
                            <div className='mb-8 w-fit rounded-4xl bg-[#f0f0f3] p-6 text-blue-600 shadow-[inset_5px_5px_10px_#bebebe,inset_-5px_-5px_10px_#ffffff] transition-colors group-hover:text-blue-500'>
                                <Microchip size={40} />
                            </div>
                            <h4 className='mb-4 text-3xl font-[1000] tracking-tighter text-slate-800 uppercase'>
                                Technical Resources
                            </h4>
                            <p className='mb-10 leading-relaxed font-medium text-slate-500'>
                                Solar Drying Methods, Soil Analysis protocols.
                            </p>
                            <div className='mb-12 space-y-4'>
                                <div className='flex items-center gap-3'>
                                    <div className='h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_5px_blue]'></div>
                                    <span className='text-[10px] font-black tracking-widest text-slate-600 uppercase opacity-60'>
                                        Hourly Capacity: 500kg+
                                    </span>
                                </div>
                                <div className='flex items-center gap-3'>
                                    <div className='h-2 w-2 rounded-full bg-orange-500 shadow-[0_0_5px_orange]'></div>
                                    <span className='text-[10px] font-black tracking-widest text-slate-600 uppercase opacity-60'>
                                        Energy: Solar / Hybrid
                                    </span>
                                </div>
                            </div>
                            <div className='mt-auto flex gap-2'>
                                <a
                                    href='/business-news'
                                    className='flex-1 rounded-2xl bg-[#f0f0f3] py-4 text-center text-[10px] font-[1000] tracking-[0.2em] text-[#1a2e21] uppercase shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] transition-all active:shadow-[inset_5px_5px_10px_#bebebe,inset_-5px_-5px_10px_#ffffff]'>
                                    {t.tech.get_info}
                                </a>
                                <a
                                    href='/farmer-help-line'
                                    className='flex-1 rounded-2xl bg-[#f0f0f3] py-4 text-center text-[10px] font-[1000] tracking-[0.2em] text-[#1a2e21] uppercase shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] transition-all active:shadow-[inset_5px_5px_10px_#bebebe,inset_-5px_-5px_10px_#ffffff]'>
                                    HELP
                                </a>
                            </div>
                        </div>

                        {/* 3. Advisory Services (Renamed & Relinked) */}
                        <a
                            href='/farmer-help-line'
                            className='group flex h-full flex-col rounded-4xl bg-[#f0f0f3] p-12 shadow-[20px_20px_60px_#bebebe,-20px_-20px_60px_#ffffff] transition-all duration-500 hover:bg-[#e0e0e3]'>
                            <div className='mb-8 w-fit rounded-4xl bg-[#f0f0f3] p-6 text-blue-600 shadow-[inset_5px_5px_10px_#bebebe,inset_-5px_-5px_10px_#ffffff] transition-colors group-hover:text-blue-500'>
                                <User size={40} />
                            </div>
                            <h4 className='mb-4 text-3xl font-[1000] tracking-tighter text-slate-800 uppercase'>
                                Advisory Services
                            </h4>
                            <p className='mb-10 leading-relaxed font-medium text-slate-500'>
                                On-demand local agronomists for field auditing.
                            </p>
                            <div className='mb-12 space-y-4'>
                                <div className='flex items-center gap-3'>
                                    <div className='h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_5px_blue]'></div>
                                    <span className='text-[10px] font-black tracking-widest text-slate-600 uppercase opacity-60'>
                                        Hourly Capacity: 500kg+
                                    </span>
                                </div>
                                <div className='flex items-center gap-3'>
                                    <div className='h-2 w-2 rounded-full bg-orange-500 shadow-[0_0_5px_orange]'></div>
                                    <span className='text-[10px] font-black tracking-widest text-slate-600 uppercase opacity-60'>
                                        Energy: Solar / Hybrid
                                    </span>
                                </div>
                            </div>
                            <button className='mt-auto w-full rounded-2xl bg-[#f0f0f3] py-4 text-xs font-[1000] tracking-[0.2em] text-[#1a2e21] uppercase shadow-[5px_5px_10px_#bebebe,-5px_-5px_10px_#ffffff] transition-all active:shadow-[inset_5px_5px_10px_#bebebe,inset_-5px_-5px_10px_#ffffff]'>
                                {t.tech.contact_expert}
                            </button>
                        </a>
                    </div>
                </div>
            </section>

            {/* 7. ANNONCES DE MACHINERIE AGRICOLE */}
            <section className='bg-[#1e293b] py-24 text-white'>
                <div className='mx-auto grid max-w-360 grid-cols-12 items-center gap-20 px-6'>
                    <div className='col-span-4 space-y-10'>
                        <h2 className='text-5xl leading-none font-[1000] tracking-tighter uppercase'>
                            {t.rent.title} <br />
                            {t.rent.title_2}
                        </h2>
                        <p className='text-sm leading-relaxed font-medium text-white/50'>{t.rent.desc}</p>
                        <div className='space-y-6'>
                            {[
                                { label: t.rent.cond_1, icon: <ShieldCheck className='text-[#4CAF50]' /> },
                                { label: t.rent.cond_2, icon: <CheckCircle2 className='text-[#4CAF50]' /> },
                                { label: t.rent.cond_3, icon: <CheckCircle2 className='text-[#4CAF50]' /> }
                            ].map((feature, i) => (
                                <div
                                    key={i}
                                    className='flex items-center gap-4 text-sm font-black tracking-widest uppercase'>
                                    {feature.icon} {feature.label}
                                </div>
                            ))}
                        </div>
                        <a
                            href='/machinery-tools'
                            className='inline-block rounded-2xl bg-white px-10 py-4 text-center text-xs font-black tracking-[0.3em] text-slate-900 uppercase shadow-2xl transition hover:bg-[#4CAF50] hover:text-white'>
                            {t.rent.btn}
                        </a>
                    </div>
                    <div className='col-span-8 grid grid-cols-2 gap-8'>
                        {[
                            {
                                name: 'Massey Ferguson 385',
                                price: 'Contact for Price',
                                condition: 'Warranty Incl.',
                                loc: 'Addis Ababa',
                                img: 'https://images.unsplash.com/photo-1592868218151-51213f706212?q=80&w=600'
                            },
                            {
                                name: 'Power Tiller 12HP',
                                price: '45,000 ETB',
                                condition: 'Grade A Used',
                                loc: 'Bahir Dar',
                                img: 'https://images.unsplash.com/photo-1595246733230-0584488b394d?q=80&w=600'
                            }
                        ].map((machine, i) => (
                            <a
                                href='#machinery-tools-tractors'
                                key={i}
                                className='group relative block overflow-hidden rounded-[3rem] border border-white/10 bg-white/5 p-0 transition hover:bg-white/10'>
                                <div className='relative h-48 w-full'>
                                    <img
                                        src={machine.img}
                                        alt={machine.name}
                                        className='absolute inset-0 h-full w-full object-cover transition-transform group-hover:scale-105'
                                    />
                                    <div className='absolute inset-0 bg-linear-to-t from-[#1e293b] to-transparent'></div>
                                </div>
                                <div className='relative z-10 -mt-12 p-8'>
                                    <div className='mb-4 flex items-start justify-between'>
                                        <div>
                                            <h4 className='text-2xl font-black tracking-tighter'>{machine.name}</h4>
                                            <p className='mt-1 text-[10px] font-black tracking-widest text-[#4CAF50] uppercase'>
                                                {machine.loc}
                                            </p>
                                        </div>
                                        <div className='rounded-lg bg-white/10 p-2 text-[10px] font-black tracking-tighter uppercase'>
                                            {machine.condition}
                                        </div>
                                    </div>
                                    <div className='mt-6 flex items-center justify-between border-t border-white/10 pt-4'>
                                        <p className='text-xl font-black tracking-tighter text-[#4CAF50]'>
                                            {machine.price}
                                        </p>
                                        <button className='rounded-xl bg-white p-3 text-slate-900 transition hover:bg-[#4CAF50] hover:text-white'>
                                            <ChevronRight size={20} />
                                        </button>
                                    </div>
                                </div>
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            {/* 8. VEILLE SANITAIRE & ALERTES */}
            <section className='relative overflow-hidden border-t bg-white py-32'>
                <div className='mx-auto flex max-w-360 flex-col items-center px-6'>
                    <div className='mb-20 flex flex-col items-center gap-6 text-center'>
                        <div className='animate-bounce rounded-3xl bg-green-500 p-6 text-white shadow-2xl shadow-green-200'>
                            <Sprout size={48} strokeWidth={3} />
                        </div>
                        <div>
                            <h2 className='text-6xl font-[1000] tracking-tighter text-slate-900 uppercase'>
                                {t.alert.title}
                            </h2>
                            <p className='mt-2 text-xs font-black tracking-[0.5em] text-green-600 uppercase'>
                                {t.alert.sub}
                            </p>
                        </div>
                    </div>
                    <div className='grid w-full grid-cols-12 gap-10'>
                        <div className='col-span-8'>
                            <div className='space-y-12 rounded-[4rem] bg-[#e8f5e9] p-12 shadow-[20px_20px_60px_#c5dcc8,-20px_-20px_60px_#ffffff]'>
                                <div className='flex items-start justify-between'>
                                    <h3 className='text-3xl font-[1000] tracking-tighter text-green-900 uppercase'>
                                        {t.alert.bulletin}
                                    </h3>
                                    <div className='flex gap-2'>
                                        <span className='h-3 w-3 animate-ping rounded-full bg-green-500'></span>
                                        <span className='text-[10px] font-black tracking-widest text-green-600 uppercase'>
                                            {t.alert.live}
                                        </span>
                                    </div>
                                </div>
                                <div className='space-y-6'>
                                    {marketAlerts.map((alert) => (
                                        <div
                                            key={alert.id}
                                            className='group cursor-pointer rounded-3xl border border-green-100 bg-white p-8 shadow-xl shadow-green-900/5 transition-transform duration-500 hover:-translate-x-2'>
                                            <div className='mb-6 flex items-start justify-between'>
                                                <div className='flex items-center gap-4'>
                                                    <div
                                                        className={`rounded-xl p-3 ${alert.severity === 'Critical' ? 'bg-red-600 text-white' : 'bg-orange-100 text-orange-600'}`}>
                                                        <ThermometerSun size={24} />
                                                    </div>
                                                    <div>
                                                        <h5 className='text-xl font-black tracking-tighter text-slate-800 uppercase'>
                                                            {alert.type}
                                                        </h5>
                                                        <p className='text-[10px] font-black tracking-widest text-red-500 uppercase italic'>
                                                            {alert.severity} Level
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className='text-xs font-bold text-slate-400'>{alert.date}</span>
                                            </div>
                                            <p className='mb-6 leading-relaxed font-semibold text-slate-600 transition-colors group-hover:text-green-900'>
                                                {alert.message}
                                            </p>
                                            <div className='flex gap-2'>
                                                {alert.area.map((a, i) => (
                                                    <span
                                                        key={i}
                                                        className='rounded-lg bg-green-50 px-3 py-1 text-[9px] font-black tracking-tighter text-green-700 uppercase'>
                                                        Zone: {a}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <button className='w-full rounded-2xl bg-[#1a2e21] py-5 text-sm font-black tracking-widest text-white uppercase shadow-2xl transition hover:bg-[#4CAF50] active:scale-95'>
                                    DOWNLOAD AND PRINT YOUR ETHIOPIAN AGRI-CALENDAR
                                </button>
                            </div>
                        </div>
                        <div className='col-span-4 flex flex-col gap-8'>
                            <div className='group relative flex-1 overflow-hidden rounded-[3rem] bg-blue-400 p-0 text-white'>
                                <div className='absolute inset-0 animate-pulse bg-blue-500 opacity-50'></div>
                                <div className='absolute inset-0 flex items-center justify-center'>
                                    <CloudRain size={80} className='animate-bounce text-white opacity-80' />
                                    <Sun
                                        size={60}
                                        className='animate-spin-slow absolute top-10 right-10 text-yellow-300'
                                    />
                                    <Cloud size={100} className='absolute bottom-10 left-10 text-white opacity-60' />
                                </div>
                                <div className='absolute bottom-0 left-0 w-full bg-linear-to-t from-blue-900 to-transparent p-8'>
                                    <h4 className='mb-2 flex items-center gap-3 text-xl font-[1000] tracking-tighter uppercase'>
                                        {t.alert.map}
                                    </h4>
                                    <p className='text-xs font-bold'>Live Precipitation Data</p>
                                </div>
                            </div>
                            <div className='relative space-y-6 overflow-hidden rounded-[3rem] bg-[#1a2e21] p-10 text-white'>
                                <div className='absolute top-0 right-0 rounded-full bg-[#4CAF50] p-20 opacity-10 blur-3xl'></div>
                                <h4 className='flex items-center gap-3 text-xl font-[1000] tracking-tighter uppercase'>
                                    <HelpCircle className='text-[#4CAF50]' /> EUDR COMPLIANCE
                                </h4>
                                <p className='text-xs leading-relaxed font-medium text-white/60'>
                                    Use Geofencing to prove your harvest origin and avoid EU export penalties.
                                </p>
                                <div className='space-y-4 border-t border-white/10 pt-4'>
                                    <button className='w-full rounded-xl bg-[#4CAF50] py-3 text-[10px] font-black tracking-[0.3em] text-white uppercase shadow-lg'>
                                        {t.alert.discover_geo}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='mt-12 flex w-full flex-col overflow-hidden rounded-[3rem] bg-slate-900 text-white md:flex-row'>
                        <div className='flex flex-1 flex-col justify-center p-12'>
                            <h3 className='mb-4 text-4xl font-[1000] tracking-tighter uppercase'>
                                Geofencing & <br />
                                <span className='text-[#4CAF50]'>Credit Score</span>
                            </h3>
                            <p className='mb-8 max-w-md text-sm leading-relaxed text-gray-400'>
                                Leverage satellite data to prove your land history and unlock better financing rates
                                with our partner banks.
                            </p>
                            <button className='w-fit rounded-xl bg-white px-8 py-4 text-xs font-black tracking-widest text-slate-900 uppercase transition hover:bg-[#4CAF50] hover:text-white'>
                                {t.alert.discover_tools}
                            </button>
                        </div>
                        <div className='relative h-64 flex-1 md:h-auto'>
                            <img
                                src='https://images.unsplash.com/photo-1560493676-04071c5f467b?q=80&w=1000&auto=format&fit=crop'
                                alt='Geofencing Tech'
                                className='absolute inset-0 h-full w-full object-cover'
                            />
                            <div className='absolute inset-0 bg-linear-to-r from-slate-900 to-transparent'></div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CONTACT US SECTION */}
            <section id='contact-us' className='bg-white py-20'>
                <div className='mx-auto max-w-360 px-6 text-center'>
                    <h2 className='mb-6 text-4xl font-[1000] text-[#1a2e21] uppercase'>Contact Us</h2>
                    <p className='mb-8 text-gray-500'>
                        Need a specific quote or have questions? Our team is ready to help.
                    </p>
                    <form className='mx-auto max-w-lg space-y-4' onSubmit={handleContactSubmit}>
                        <input
                            type='email'
                            placeholder='Your Email'
                            className='w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-[#4CAF50]'
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                            required
                        />
                        <textarea
                            placeholder='Your Message'
                            rows={4}
                            className='w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-[#4CAF50]'
                            value={contactMessage}
                            onChange={(e) => setContactMessage(e.target.value)}
                            required></textarea>
                        <button
                            type='submit'
                            className='w-full rounded-xl bg-[#1a2e21] py-4 text-white hover:bg-[#4CAF50]'>
                            Send Message
                        </button>
                    </form>
                </div>
            </section>

            {/* FOOTER */}
            <footer className='border-t-16 border-[#1a2e21] bg-slate-900 pt-32 pb-12 text-white'>
                <div className='mx-auto max-w-360 px-6'>
                    <div className='grid grid-cols-12 gap-20 pb-24'>
                        <div className='col-span-4 space-y-10'>
                            <div className='flex items-center gap-4'>
                                <div className='rounded-2xl bg-white p-3 text-slate-900'>
                                    <Factory size={32} />
                                </div>
                                <div>
                                    <h3 className='text-3xl leading-none font-[1000] tracking-tighter'>AGROSPACE</h3>
                                    <p className='mt-1 text-[10px] font-black tracking-[0.4em] text-[#4CAF50] uppercase'>
                                        Ethiopian Marketplace
                                    </p>
                                </div>
                            </div>
                            <p className='max-w-sm text-justify text-xs leading-relaxed font-medium tracking-tighter text-slate-500 uppercase'>
                                Leading industrial-scale digital infrastructure for the Ethiopian agricultural
                                ecosystem. Securing the value chain through advanced KYC, real-time price intelligence,
                                and local logistic automation.
                            </p>
                            <div className='flex gap-4'>
                                {[Facebook, Twitter, Instagram, Linkedin, Mail].map((Icon, i) => (
                                    <button
                                        key={i}
                                        className='group flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800 transition hover:bg-[#4CAF50] hover:text-white'>
                                        <Icon size={20} className='transition group-hover:scale-110' />
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className='col-span-2 space-y-8'>
                            <h5 className='border-b border-slate-800 pb-4 text-sm font-black tracking-[0.3em] text-[#4CAF50] uppercase'>
                                Categories
                            </h5>
                            <nav className='flex flex-col gap-4 text-xs font-black tracking-widest text-slate-500 uppercase'>
                                <a href='#' className='flex items-center justify-between transition hover:text-white'>
                                    Coffee <ChevronRight size={12} />
                                </a>
                                <a href='#' className='flex items-center justify-between transition hover:text-white'>
                                    Oilseeds <ChevronRight size={12} />
                                </a>
                                <a href='#' className='flex items-center justify-between transition hover:text-white'>
                                    Grains <ChevronRight size={12} />
                                </a>
                                <a href='#' className='flex items-center justify-between transition hover:text-white'>
                                    Vegetables <ChevronRight size={12} />
                                </a>
                                <a href='#' className='flex items-center justify-between transition hover:text-white'>
                                    Fruits <ChevronRight size={12} />
                                </a>
                                <a href='#' className='flex items-center justify-between transition hover:text-white'>
                                    Herbs <ChevronRight size={12} />
                                </a>
                            </nav>
                        </div>
                        <div className='col-span-3 space-y-8'>
                            <h5 className='border-b border-slate-800 pb-4 text-sm font-black tracking-[0.3em] text-[#4CAF50] uppercase'>
                                Trade Services
                            </h5>
                            <div className='grid grid-cols-1 gap-4'>
                                {[
                                    { label: t.hero.items.analysis, icon: <BarChart3 size={16} /> },
                                    { label: t.logistics.title_2, icon: <Truck size={16} /> },
                                    { label: t.hero.items.verify, icon: <ShieldCheck size={16} /> },
                                    { label: 'Technology Hub', icon: <Microchip size={16} /> },
                                    { label: t.nav.help, icon: <HelpCircle size={16} /> },
                                    { label: 'Trade Assurance', icon: <Lock size={16} /> }
                                ].map((s, i) => (
                                    <div
                                        key={i}
                                        className='group flex cursor-pointer items-center gap-3 text-xs font-black tracking-widest text-slate-500 uppercase hover:text-white'>
                                        <span className='text-[#4CAF50] transition group-hover:scale-125'>
                                            {s.icon}
                                        </span>{' '}
                                        {s.label}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className='col-span-3 space-y-10'>
                            <div className='rounded-4xl border border-white/5 bg-[#1a2e21] p-8 shadow-2xl'>
                                <h5 className='mb-6 text-xs font-black tracking-[0.2em] text-[#4CAF50] uppercase'>
                                    {t.footer.stay}
                                </h5>
                                <p className='mb-6 text-[10px] leading-relaxed font-bold text-slate-400'>
                                    {t.footer.sub_text}
                                </p>
                                <div className='flex flex-col gap-3'>
                                    <div className='flex items-center gap-3 rounded-xl border border-white/5 bg-slate-800 p-3 ring-[#4CAF50]/50 transition focus-within:ring-2'>
                                        <Mail size={16} className='text-slate-500' />
                                        <input
                                            type='email'
                                            placeholder='Email Address'
                                            className='w-full bg-transparent text-xs font-bold outline-none'
                                        />
                                    </div>
                                    <button
                                        onClick={() => alert('Subscribed!')}
                                        className='rounded-xl bg-[#4CAF50] py-4 text-[10px] font-black tracking-[0.3em] text-white uppercase shadow-xl shadow-[#4CAF50]/20 transition hover:bg-[#45a049] active:scale-95'>
                                        {t.footer.btn}
                                    </button>
                                </div>
                            </div>
                            <div className='flex items-center gap-4 px-4 opacity-50 grayscale transition duration-1000 hover:grayscale-0'>
                                <CreditCard size={32} />
                                <Lock size={32} />
                                <CheckCircle2 size={32} />
                            </div>
                        </div>
                    </div>
                    <div className='flex flex-col items-center gap-6 border-t border-slate-800 pt-12'>
                        <div className='flex gap-12 text-[10px] font-black tracking-[0.4em] text-slate-500 uppercase'>
                            <a href='#' className='transition hover:text-white'>
                                {t.footer.priv}
                            </a>
                            <a href='#' className='border-x border-slate-800 px-12 transition hover:text-white'>
                                {t.footer.terms}
                            </a>
                            <a href='#' className='transition hover:text-white'>
                                Security Audit 2026
                            </a>
                        </div>
                        <p className='text-[9px] font-black tracking-[0.6em] text-slate-700 uppercase'>
                            © 2026 AGROSPACE • GLOBAL AGRO-INDUSTRIAL INFRASTRUCTURE
                        </p>
                    </div>
                </div>
            </footer>

            {/* FLOATING ACTION BUTTONS */}
            <div className='fixed right-10 bottom-10 z-200 flex flex-col gap-4'>
                <div className='relative'>
                    {showBubbleHelp && (
                        <div className='animate-in slide-in-from-right-4 absolute top-4 right-20 w-48 rounded-lg bg-white p-3 text-xs font-bold shadow-xl'>
                            How can we assist your harvest today?
                        </div>
                    )}
                    <button
                        onClick={() => setShowBubbleHelp(!showBubbleHelp)}
                        className='group flex h-16 w-16 items-center justify-center rounded-4xl bg-[#4CAF50] text-white shadow-2xl shadow-[#4CAF50]/40 transition-all hover:scale-110 active:scale-95'>
                        <HelpCircle size={32} />
                    </button>
                </div>
                <div className='relative'>
                    {showBubbleAlert && (
                        <div className='animate-in slide-in-from-right-4 absolute top-4 right-20 w-48 rounded-lg bg-white p-3 text-xs font-bold text-red-600 shadow-xl'>
                            Report an urgent sanitary or price alert immediately.
                        </div>
                    )}
                    <button
                        onClick={() => setShowBubbleAlert(!showBubbleAlert)}
                        className='group flex h-16 w-16 items-center justify-center rounded-4xl border border-white/10 bg-[#1a2e21] text-white shadow-2xl shadow-black/20 transition-all hover:scale-110 active:scale-95'>
                        <AlertTriangle size={32} className='animate-pulse text-red-500' />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AgroMarketplace;