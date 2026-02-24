import { useState, useRef, useEffect } from 'react';
import { 
  FileText, Search, Folder, File, Download, Upload, 
  Eye, Trash2, MoreVertical, Plus, Filter, Grid, List,
  Calendar, Tag, Clock, Edit2, Save, X, FolderPlus, Printer, Share2,
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight,
  ListOrdered, Type, Highlighter, Undo, Redo,
  ChevronDown, ChevronRight, Minimize, Maximize2
} from 'lucide-react';

interface Document {
  id: string;
  name: string;
  type: 'pdf' | 'doc' | 'xlsx' | 'img' | 'other';
  category: string;
  size: number;
  uploadDate: string;
  modifiedDate: string;
  tags: string[];
  description?: string;
  editable?: boolean;
  content?: DocumentContent;
  fullContent?: string;
}

interface DocumentContent {
  title: string;
  titleAmharic: string;
  content: string;
  contentAmharic: string;
  issuedBy: string;
  issuedByAmharic: string;
  validUntil?: string;
  stampNumber?: string;
  signatureName?: string;
  signatureTitle?: string;
}

// 10 Complete Ethiopian Agricultural Administrative Documents
const defaultDocuments: Document[] = [
  {
    id: '1',
    name: 'Certificat_Propriete_Fonciere.doc',
    type: 'doc',
    category: 'Administrative',
    size: 2500000,
    uploadDate: '2024-01-10',
    modifiedDate: '2024-01-15',
    tags: ['certificate', 'land', 'property'],
    description: 'Agricultural Land Property Certificate - Ethiopia',
    editable: true,
    fullContent: `<h1 style="text-align: center; color: #1a5f2a;"><u>AGRICULTURAL LAND PROPERTY CERTIFICATE</u></h1>
<h2 style="text-align: center;">Land Ownership Document</h2>
<hr>
<p><strong>Certificate Number:</strong> CPFA-2024-001234</p>
<p><strong>Issue Date:</strong> January 15, 2024</p>
<hr>
<h3>OWNER INFORMATION</h3>
<p><strong>Full Name:</strong> ______________________________</p>
<p><strong>Father's Name:</strong> ______________________________</p>
<p><strong>Identification Number:</strong> ______________________________</p>
<p><strong>Phone Number:</strong> ______________________________</p>
<hr>
<h3>PARCEL INFORMATION</h3>
<p><strong>Zone:</strong> ______________________________</p>
<p><strong>Wereda:</strong> ______________________________</p>
<p><strong>Kebele:</strong> ______________________________</p>
<p><strong>Total Area:</strong> ___________ hectares</p>
<p><strong>GPS Coordinates:</strong> ______________________________</p>
<hr>
<h3>TYPE OF USE</h3>
<p><input type="checkbox"> Agriculture</p>
<p><input type="checkbox"> Livestock</p>
<p><input type="checkbox"> Mixed</p>
<hr>
<h3>DECLARATION</h3>
<p>I hereby certify that all information provided is true and accurate.</p>
<hr>
<p style="text-align: center;"><strong>_SIGNATURE AND STAMP_</strong></p>
<br>
<p><strong>Kebele Administration:</strong></p>
<p>Name: _________________ Date: _____________</p>`
  },
  {
    id: '2',
    name: 'Autorisation_Exploitation_Agricole.doc',
    type: 'doc',
    category: 'Administrative',
    size: 2200000,
    uploadDate: '2024-01-08',
    modifiedDate: '2024-01-12',
    tags: ['authorization', 'exploitation', 'farm'],
    description: 'Agricultural Exploitation Authorization - Ethiopia',
    editable: true,
    fullContent: `<h1 style="text-align: center; color: #1a5f2a;"><u>AGRICULTURAL EXPLOITATION AUTHORIZATION</u></h1>
<h2 style="text-align: center;">Farming Activity Permit</h2>
<hr>
<p><strong>Authorization Number:</strong> AEA-2024-00891</p>
<p><strong>Date:</strong> January 8, 2024</p>
<hr>
<h3>1. APPLICANT INFORMATION</h3>
<p><strong>Name:</strong> _____________________________</p>
<p><strong>Address:</strong> _____________________________</p>
<p><strong>Kebele:</strong> _____________________________</p>
<p><strong>Phone:</strong> _____________________________</p>
<hr>
<h3>2. FARM DESCRIPTION</h3>
<p><strong>Farm Name:</strong> _____________________________</p>
<p><strong>Area:</strong> ____________ hectares</p>
<p><strong>Crop Type:</strong></p>
<ul>
<li>Cereals</li>
<li>Legumes</li>
<li>Vegetables</li>
<li>Other</li>
</ul>
<hr>
<h3>3. AVAILABLE EQUIPMENT</h3>
<p>□ Tractor</p>
<p>□ Plow</p>
<p>□ Irrigation System</p>
<p>□ Storage Hangar</p>
<hr>
<h3>4. COMMITMENTS</h3>
<p>The operator commits to:</p>
<ol>
<li>Respect current agricultural regulations</li>
<li>Maintain soil quality</li>
<li>Use water resources responsibly</li>
<li>Keep activity records</li>
</ol>
<hr>
<p style="text-align: center;"><strong>APPROVAL</strong></p>
<p>Date: _____________ Signature: _____________</p>
<p>Official Stamp: _____________</p>`
  },
  {
    id: '3',
    name: 'Demande_Subvention_Agricole.doc',
    type: 'doc',
    category: 'Administrative',
    size: 1950000,
    uploadDate: '2024-01-05',
    modifiedDate: '2024-01-10',
    tags: ['subsidy', 'request', 'agriculture'],
    description: 'Agricultural Subsidy Request - Ethiopia',
    editable: true,
    fullContent: `<h1 style="text-align: center; color: #1a5f2a;"><u>AGRICULTURAL SUBSIDY REQUEST</u></h1>
<h2 style="text-align: center;">Farming Support Application</h2>
<hr>
<p><strong>Application Number:</strong> DSA-2024-00456</p>
<p><strong>Date:</strong> January 5, 2024</p>
<hr>
<h3>APPLICANT IDENTIFICATION</h3>
<p><strong>Full Name:</strong> _____________________________</p>
<p><strong>Identification Number:</strong> _____________________________</p>
<p><strong>Address:</strong> _____________________________</p>
<p><strong>Zone/Wereda/Kebele:</strong> _____________________________</p>
<p><strong>Phone:</strong> _____________________________</p>
<hr>
<h3>FARM INFORMATION</h3>
<p><strong>Farm Name:</strong> _____________________________</p>
<p><strong>Cultivated Area:</strong> ___________ hectares</p>
<p><strong>Main Crop Type:</strong> _____________________________</p>
<p><strong>Expected Production:</strong> ___________ tons</p>
<hr>
<h3>SUBSIDY AMOUNT REQUESTED</h3>
<table border="1" cellpadding="5" style="width: 100%;">
<tr><th>Input Type</th><th>Quantity</th><th>Estimated Cost</th></tr>
<tr><td>Seeds</td><td></td><td></td></tr>
<tr><td>Fertilizer</td><td></td><td></td></tr>
<tr><td>Pesticides</td><td></td><td></td></tr>
<tr><td>Fuel</td><td></td><td></td></tr>
<tr><td colspan="2"><strong>TOTAL</strong></td><td></td></tr>
</table>
<hr>
<h3>REQUIRED DOCUMENTS</h3>
<p>□ Copy of identification document</p>
<p>□ Land certificate</p>
<p>□ Input quotation</p>
<p>□ Bank statement</p>
<hr>
<p>I certify the accuracy of the information provided.</p>
<p>Date: _____________ Signature: _____________</p>`
  },
  {
    id: '4',
    name: 'Permis_Irrigation.doc',
    type: 'doc',
    category: 'Administrative',
    size: 1800000,
    uploadDate: '2024-01-02',
    modifiedDate: '2024-01-05',
    tags: ['permit', 'irrigation', 'water'],
    description: 'Irrigation Permit - Ethiopia',
    editable: true,
    fullContent: `<h1 style="text-align: center; color: #1a5f2a;"><u>IRRIGATION PERMIT</u></h1>
<h2 style="text-align: center;">Water Usage Authorization</h2>
<hr>
<p><strong>Permit Number:</strong> PI-2024-00234</p>
<p><strong>Issue Date:</strong> January 2, 2024</p>
<hr>
<h3>1. HOLDER IDENTIFICATION</h3>
<p><strong>Name:</strong> _____________________________</p>
<p><strong>Address:</strong> _____________________________</p>
<p><strong>Phone:</strong> _____________________________</p>
<hr>
<h3>2. WATER SOURCE</h3>
<p><strong>Source Type:</strong></p>
<p>□ River</p>
<p>□ Lake</p>
<p>□ Groundwater</p>
<p>□ Dam</p>
<p><strong>Source Name:</strong> _____________________________</p>
<hr>
<h3>3. SYSTEM CHARACTERISTICS</h3>
<p><strong>Irrigation Type:</strong></p>
<p>□ Drip Irrigation</p>
<p>□ Sprinkler</p>
<p>□ Gravity</p>
<p><strong>Authorized Flow Rate:</strong> ___________ L/s</p>
<p><strong>Irrigated Area:</strong> ___________ hectares</p>
<hr>
<h3>4. USAGE PERIOD</h3>
<p><strong>Start:</strong> _____________</p>
<p><strong>End:</strong> _____________</p>
<hr>
<h3>CONDITIONS</h3>
<ol>
<li>Do not exceed authorized flow rate</li>
<li>Maintain installations in good condition</li>
<li>Allow inspections</li>
<li>Report any accidents</li>
</ol>
<hr>
<p style="text-align: center;"><strong>OFFICIAL VALIDATION</strong></p>
<p>Date: _____________ Signature: _____________</p>
<p>Stamp: _____________</p>`
  },
  {
    id: '5',
    name: 'Registre_Exploitation_Agricole.doc',
    type: 'doc',
    category: 'Administrative',
    size: 2100000,
    uploadDate: '2023-12-28',
    modifiedDate: '2024-01-02',
    tags: ['register', 'farm', 'exploitation'],
    description: 'Agricultural Exploitation Register - Ethiopia',
    editable: true,
    fullContent: `<h1 style="text-align: center; color: #1a5f2a;"><u>AGRICULTURAL EXPLOITATION REGISTER</u></h1>
<h2 style="text-align: center;">Farming Activity Record</h2>
<hr>
<h3>GENERAL INFORMATION</h3>
<p><strong>Farm Name:</strong> _____________________________</p>
<p><strong>Owner:</strong> _____________________________</p>
<p><strong>Location:</strong> _____________________________</p>
<p><strong>Total Area:</strong> ___________ hectares</p>
<hr>
<h3>SEASON 2023-2024</h3>
<table border="1" cellpadding="5" style="width: 100%;">
<tr><th>Crop</th><th>Area</th><th>Planting Date</th><th>Harvest Date</th><th>Yield</th></tr>
<tr><td></td><td></td><td></td><td></td><td></td></tr>
<tr><td></td><td></td><td></td><td></td><td></td></tr>
<tr><td></td><td></td><td></td><td></td><td></td></tr>
</table>
<hr>
<h3>INPUTS USED</h3>
<table border="1" cellpadding="5" style="width: 100%;">
<tr><th>Type</th><th>Quantity</th><th>Date</th><th>Supplier</th></tr>
<tr><td>NPS Fertilizer</td><td></td><td></td><td></td></tr>
<tr><td>Urea</td><td></td><td></td><td></td></tr>
<tr><td>Seeds</td><td></td><td></td><td></td></tr>
</table>
<hr>
<h3>EQUIPMENT</h3>
<p>□ Tractor - Brand: ___________ Model: ___________</p>
<p>□ Plow</p>
<p>□ Seeder</p>
<p>□ Harvester</p>
<p>□ Truck</p>
<hr>
<h3>LABOR</h3>
<p><strong>Permanent:</strong> ___________ persons</p>
<p><strong>Temporary:</strong> ___________ persons</p>
<hr>
<p><strong>Last Updated:</strong> _____________</p>
<p><strong>Signature:</strong> _____________</p>`
  },
  {
    id: '6',
    name: 'Certificat_Production_Biologique.doc',
    type: 'doc',
    category: 'Administrative',
    size: 1950000,
    uploadDate: '2023-12-25',
    modifiedDate: '2023-12-30',
    tags: ['certificate', 'organic', 'production'],
    description: 'Organic Production Certificate - Ethiopia',
    editable: true,
    fullContent: `<h1 style="text-align: center; color: #1a5f2a;"><u>ORGANIC PRODUCTION CERTIFICATE</u></h1>
<h2 style="text-align: center;">Organic Farming Certificate</h2>
<hr>
<p><strong>Certificate Number:</strong> CPB-2023-00789</p>
<p><strong>Issue Date:</strong> December 25, 2023</p>
<p><strong>Valid Until:</strong> December 25, 2025</p>
<hr>
<h3>PRODUCER</h3>
<p><strong>Name:</strong> _____________________________</p>
<p><strong>Address:</strong> _____________________________</p>
<p><strong>Phone:</strong> _____________________________</p>
<p><strong>Email:</strong> _____________________________</p>
<hr>
<h3>CERTIFIED PRODUCTS</h3>
<table border="1" cellpadding="5" style="width: 100%;">
<tr><th>Product</th><th>Variety</th><th>Area (ha)</th><th>Certification Standard</th></tr>
<tr><td>Teff</td><td></td><td></td><td>Ethiopian Organic</td></tr>
<tr><td>Wheat</td><td></td><td></td><td>Ethiopian Organic</td></tr>
<tr><td>Beans</td><td></td><td></td><td>Ethiopian Organic</td></tr>
</table>
<hr>
<h3>INSPECTION RESULTS</h3>
<p><strong>Last Inspection:</strong> December 15, 2023</p>
<p><strong>Inspector:</strong> _____________________________</p>
<p><strong>Results:</strong> Compliant</p>
<hr>
<p style="text-align: center;"><strong>CERTIFICATION BODY</strong></p>
<p>Ethiopian Organic Certification Agency</p>
<p>Signature: _____________ Stamp: _____________</p>`
  },
  {
    id: '7',
    name: 'Contrat_Cooperative_Membership.doc',
    type: 'doc',
    category: 'Administrative',
    size: 2200000,
    uploadDate: '2023-12-20',
    modifiedDate: '2023-12-28',
    tags: ['contract', 'cooperative', 'membership'],
    description: "Contrat d'adhésion à la coopérative - Éthiopie",
    editable: true,
    fullContent: `<h1 style="text-align: center; color: #1a5f2a;"><u>CONTRAT D'ADHÉSION À LA COOPÉRATIVE</u></h1>
<h2 style="text-align: center;">የስራ ማህበር አባልነት ውስጥ መግባት ስምምነት</h2>
<hr>
<p><strong>Numéro de contrat:</strong> CCM-2023-00156</p>
<p><strong>Date d'adhésion:</strong> 20 Décembre 2023</p>
<hr>
<h3>INFORMATIONS DU MEMBRE</h3>
<p><strong>Nom complet / ሙሉ ስም:</strong> _____________________________</p>
<p><strong>Nom du père / የአባት ስም:</strong> _____________________________</p>
<p><strong>Date de naissance / የትውልድ ቀን:</strong> _____________</p>
<p><strong>Numéro d'identification / መታወቂያ:</strong> _____________________________</p>
<p><strong>Adresse / አድራሻ:</strong> _____________________________</p>
<p><strong>Téléphone / ስልክ:</strong> _____________________________</p>
<hr>
<h3>COOPÉRATIVE</h3>
<p><strong>Nom de la coopérative:</strong> _____________________________</p>
<p><strong>Siège / መሥሪያ ቤት:</strong> _____________________________</p>
<p><strong>Numéro d'enregistrement:</strong> _____________________________</p>
<hr>
<h3>APPORT EN CAPITAL</h3>
<p><strong>Parts sociales souscrites:</strong> ___________ parts</p>
<p><strong>Valeur unitaire:</strong> ___________ ETB</p>
<p><strong>Montant total:</strong> ___________ ETB</p>
<p><strong>Mode de paiement:</strong></p>
<p>□ Espèces □ Virement □ Partage sur récolte</p>
<hr>
<h3>DROITS ET OBLIGATIONS</h3>
<p><strong>Droits du membre:</strong></p>
<ul>
<li>Participer aux assemblées générales</li>
<li>Élection et éligibilité aux instances dirigeantes</li>
<li>Accéder aux services de la coopérative</li>
<li>Bénéficier des ristournes</li>
</ul>
<p><strong>Obligations du membre:</strong></p>
<ul>
<li>Respecter les statuts et règlement intérieur</li>
<li>Participer aux activités</li>
<li>Payer les parts sociales</li>
<li>Livrer sa production à la coopérative</li>
</ul>
<hr>
<p><strong>Signature du membre:</strong> _____________ Date: _____________</p>
<p><strong>Signature du Président:</strong> _____________ Date: _____________</p>
<p><strong>Cachet de la coopérative:</strong> _____________</p>`
  },
  {
    id: '8',
    name: 'Demande_Exoneration_Fiscale.doc',
    type: 'doc',
    category: 'Administrative',
    size: 1800000,
    uploadDate: '2023-12-15',
    modifiedDate: '2023-12-20',
    tags: ['tax', 'exoneration', 'request'],
    description: "Demande d'exonération fiscale agricole - Éthiopie",
    editable: true,
    fullContent: `<h1 style="text-align: center; color: #1a5f2a;"><u>DEMANDE D'EXONÉRATION FISCALE AGRICOLE</u></h1>
<h2 style="text-align: center;">የግብርና ግብር ነፃነት ጠየቅ</h2>
<hr>
<p><strong>Numéro de demande:</strong> DEF-2023-00345</p>
<p><strong>Date:</strong> 15 Décembre 2023</p>
<hr>
<h3>IDENTIFICATION DU DEMANDEUR</h3>
<p><strong>Nom / ስም:</strong> _____________________________</p>
<p><strong>Numéro TIN / የግብር መለያ:</strong> _____________________________</p>
<p><strong>Adresse / አድራሻ:</strong> _____________________________</p>
<p><strong>Téléphone / ስልክ:</strong> _____________________________</p>
<hr>
<h3>TYPE D'EXONÉRATION DEMANDÉE</h3>
<p>□ Exonération de TVA sur intrants agricoles</p>
<p>□ Exonération de droits de douane sur équipements</p>
<p>□ Exonération sur revenu agricole</p>
<p>□ Autre: _____________________________</p>
<hr>
<h3>MOTIFS DE LA DEMANDE</h3>
<p><strong>Exploitation agricole / ግብርና ሥራ:</strong></p>
<p><strong>Superficie / ስፋት:</strong> ___________ hectares</p>
<p><strong>Production principale:</strong> _____________________________</p>
<p><strong>Nombre d'employés / የሰራተኞች ቁጥር:</strong> ___________</p>
<hr>
<h3>DOCUMENTS JOINTS</h3>
<p>□ Certificat d'exploitation agricole</p>
<p>□ Registre commercial</p>
<p>□ Preuve d'activité agricole</p>
<p>□ Relevé bancaire</p>
<p>□ Liste des équipements</p>
<hr>
<h3>ENGAGEMENT</h3>
<p>Je m'engage à:</p>
<ol>
<li>Utiliser les avantages fiscaux exclusivement pour l'activité agricole</li>
<li>Tenir une comptabilité séparée</li>
<li>Soumettre les rapports annuels</li>
<li>Inform er l'administration de tout changement</li>
</ol>
<hr>
<p>Date: _____________ Signature: _____________</p>
<p>Cachet: _____________</p>
<br>
<p style="text-align: center;"><strong>ACCUSÉ DE RÉCEPTION</strong></p>
<p>Reçu le: _____________ Par: _____________</p>`
  },
  {
    id: '9',
    name: 'Rapport_Activite_Annual_Cooperative.doc',
    type: 'doc',
    category: 'Administrative',
    size: 2400000,
    uploadDate: '2023-12-10',
    modifiedDate: '2023-12-15',
    tags: ['report', 'annual', 'cooperative'],
    description: "Rapport d'activité annuel coopérative - Éthiopie",
    editable: true,
    fullContent: `<h1 style="text-align: center; color: #1a5f2a;"><u>RAPPORT D'ACTIVITÉ ANNUEL</u></h1>
<h2 style="text-align: center;">ዓመታዊ የሥራ ሪፖርት</h2>
<hr>
<p><strong>Coopérative:</strong> _____________________________</p>
<p><strong>Exercice / ዓመት:</strong> 2023</p>
<p><strong>Date de l'assemblée:</strong> _____________</p>
<hr>
<h3>1. INFORMATIONS GÉNÉRALES</h3>
<p><strong>Nombre de membres:</strong> ___________</p>
<p><strong>Nombre de membres actifs:</strong> ___________</p>
<p><strong>Superficie totale:</strong> ___________ hectares</p>
<hr>
<h3>2. ACTIVITÉS DE L'ANNÉE</h3>
<h4>Production collectée</h4>
<table border="1" cellpadding="5" style="width: 100%;">
<tr><th>Produit</th><th>Quantité (kg)</th><th>Valeur (ETB)</th></tr>
<tr><td></td><td></td><td></td></tr>
<tr><td></td><td></td><td></td></tr>
<tr><td></td><td></td><td></td></tr>
</table>
<h4>Services fournis</h4>
<ul>
<li>Formation / ስልጠና: ___________ sessions</li>
<li>Intrants distribués / ግብዓት: ___________</li>
<li>Crédits accordés: ___________ ETB</li>
</ul>
<hr>
<h3>3. RÉSULTATS FINANCIERS</h3>
<table border="1" cellpadding="5" style="width: 100%;">
<tr><th>Postes</th><th>Montant (ETB)</th></tr>
<tr><td>Chiffre d'affaires</td><td></td></tr>
<tr><td>Charges</td><td></td></tr>
<tr><td>Bénéfice net</td><td></td></tr>
<tr><td>Réserves</td><td></td></tr>
</table>
<hr>
<h3>4. PROJETS ET PERSPECTIVES</h3>
<p>_____________________________________________</p>
<p>_____________________________________________</p>
<hr>
<h3>5. DÉCISIONS DE L'ASSEMBLÉE</h3>
<p>□ Approbation du rapport</p>
<p>□ Affectation du bénéfice</p>
<p>□ Élection nouveaux administrateurs</p>
<p>□ Modification des statuts</p>
<hr>
<p><strong>Président:</strong> _____________ Signature: _____</p>
<p><strong>Secrétaire:</strong> _____________ Signature: _____</p>
<p><strong>Trésorier:</strong> _____________ Signature: _____</p>
<p><strong>Cachet:</strong> _____</p>`
  },
  {
    id: '10',
    name: 'Declaration_Production_Annuelle.doc',
    type: 'doc',
    category: 'Administrative',
    size: 1650000,
    uploadDate: '2023-12-05',
    modifiedDate: '2023-12-10',
    tags: ['declaration', 'production', 'annual'],
    description: 'Déclaration de production annuelle - Éthiopie',
    editable: true,
    fullContent: `<h1 style="text-align: center; color: #1a5f2a;"><u>DÉCLARATION DE PRODUCTION ANNUELLE</u></h1>
<h2 style="text-align: center;">ዓመታዊ ምርት ንግግር</h2>
<hr>
<p><strong>Numéro:</strong> DPA-2023-00888</p>
<p><strong>Exercice / ዓመት:</strong> 2023</p>
<p><strong>Date:</strong> _____________</p>
<hr>
<h3>IDENTIFICATION</h3>
<p><strong>Nom de l'exploitation:</strong> _____________________________</p>
<p><strong>Nom du propriétaire:</strong> _____________________________</p>
<p><strong>Adresse:</strong> _____________________________</p>
<p><strong>Numéro d'enregistrement:</strong> _____________________________</p>
<hr>
<h3>PRODUCTION CÉRÉALIÈRE / እህል ምርት</h3>
<table border="1" cellpadding="5" style="width: 100%;">
<tr><th>Culture / ሰብል</th><th>Surface (ha)</th><th>Rendement (q/ha)</th><th>Production (q)</th></tr>
<tr><td>Teff / ጤፍ</td><td></td><td></td><td></td></tr>
<tr><td>Blé / ስንዴ</td><td></td><td></td><td></td></tr>
<tr><td>Orge / ገብስ</td><td></td><td></td><td></td></tr>
<tr><td>Maïs / በቆሎ</td><td></td><td></td><td></td></tr>
<tr><td>Sorgho / ስርጉም</td><td></td><td></td><td></td></tr>
</table>
<hr>
<h3>PRODUCTION LÉGUMINEUSES / ቅጠሎች</h3>
<table border="1" cellpadding="5" style="width: 100%;">
<tr><th>Culture</th><th>Surface</th><th>Rendement</th><th>Production</th></tr>
<tr><td>Pois chiche / ክርንሽ</td><td></td><td></td><td></td></tr>
<tr><td>Haricot / ባቄላ</td><td></td><td></td><td></td></tr>
<tr><td>Lentille / ነፈስ</td><td></td><td></td><td></td></tr>
</table>
<hr>
<h3>PRODUCTION LÉGUMES / አትክልት</h3>
<p><strong>Surface totale:</strong> ___________ ha</p>
<p><strong>Production totale:</strong> ___________ tonnes</p>
<hr>
<h3>ÉLEVAGE / እንስሳት ማርባት</h3>
<p><strong>Bovins:</strong> ___________</p>
<p><strong>Ovins:</strong> ___________</p>
<p><strong>Caprins:</strong> ___________</p>
<p><strong>Volaille:</strong> ___________</p>
<hr>
<h3>RÉSUMÉ</h3>
<p><strong>Superficie totale cultivée:</strong> ___________ ha</p>
<p><strong>Production totale:</strong> ___________ tonnes</p>
<p><strong>Valeur estimée:</strong> ___________ ETB</p>
<hr>
<p>Je certifie l'exactitude des informations déclarées.</p>
<p>Date: _____________ Signature: _____________</p>
<p>Cachet: _____________</p>`
  }
];

const categories = ['All', 'Administrative', 'Legislative', 'Permits', 'Cooperative', 'Tax', 'Financial'];

const typeIcons: Record<string, string> = {
  pdf: '📄',
  doc: '📝',
  xlsx: '📊',
  img: '🖼️',
  other: '📁',
};

// Rich Text Editor Component
const RichTextEditor: React.FC<{
  content: string;
  onChange: (content: string) => void;
  readOnly?: boolean;
}> = ({ content, onChange, readOnly = false }) => {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== content) {
      editorRef.current.innerHTML = content;
    }
  }, []);

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    onChange(editorRef.current?.innerHTML || '');
  };

  const handleInput = () => {
    onChange(editorRef.current?.innerHTML || '');
  };

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      {!readOnly && (
        <div className="bg-gray-50 border-b border-gray-200 p-2 flex flex-wrap gap-1 items-center">
          <button
            type="button"
            onClick={() => execCommand('bold')}
            className="p-2 hover:bg-gray-200 rounded transition-colors"
            title="Bold"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => execCommand('italic')}
            className="p-2 hover:bg-gray-200 rounded transition-colors"
            title="Italic"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => execCommand('underline')}
            className="p-2 hover:bg-gray-200 rounded transition-colors"
            title="Underline"
          >
            <Underline className="w-4 h-4" />
          </button>
          <div className="w-px h-6 bg-gray-300 mx-1" />
          <button
            type="button"
            onClick={() => execCommand('justifyLeft')}
            className="p-2 hover:bg-gray-200 rounded transition-colors"
            title="Align Left"
          >
            <AlignLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => execCommand('justifyCenter')}
            className="p-2 hover:bg-gray-200 rounded transition-colors"
            title="Align Center"
          >
            <AlignCenter className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => execCommand('justifyRight')}
            className="p-2 hover:bg-gray-200 rounded transition-colors"
            title="Align Right"
          >
            <AlignRight className="w-4 h-4" />
          </button>
          <div className="w-px h-6 bg-gray-300 mx-1" />
          <button
            type="button"
            onClick={() => execCommand('insertUnorderedList')}
            className="p-2 hover:bg-gray-200 rounded transition-colors"
            title="Bullet List"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => execCommand('insertOrderedList')}
            className="p-2 hover:bg-gray-200 rounded transition-colors"
            title="Numbered List"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <div className="w-px h-6 bg-gray-300 mx-1" />
          <select
            onChange={(e) => execCommand('fontSize', e.target.value)}
            className="px-2 py-1 border rounded text-sm"
            title="Font Size"
          >
            <option value="1">10px</option>
            <option value="2">12px</option>
            <option value="3">14px</option>
            <option value="4">16px</option>
            <option value="5">18px</option>
            <option value="6">24px</option>
            <option value="7">36px</option>
          </select>
          <select
            onChange={(e) => execCommand('fontName', e.target.value)}
            className="px-2 py-1 border rounded text-sm"
            title="Font Family"
          >
            <option value="Arial">Arial</option>
            <option value="Times New Roman">Times New Roman</option>
            <option value="Helvetica">Helvetica</option>
            <option value="Georgia">Georgia</option>
            <option value="Verdana">Verdana</option>
          </select>
          <div className="w-px h-6 bg-gray-300 mx-1" />
          <button
            type="button"
            onClick={() => {
              const color = prompt('Entrez la couleur (ex: #FF0000):');
              if (color) execCommand('foreColor', color);
            }}
            className="p-2 hover:bg-gray-200 rounded transition-colors"
            title="Text Color"
          >
            <Type className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              const color = prompt('Entrez la couleur de surlignage:');
              if (color) execCommand('backColor', color);
            }}
            className="p-2 hover:bg-gray-200 rounded transition-colors"
            title="Highlight"
          >
            <Highlighter className="w-4 h-4" />
          </button>
        </div>
      )}
      <div
        ref={editorRef}
        contentEditable={!readOnly}
        onInput={handleInput}
        className="min-h-100 p-4 focus:outline-none prose max-w-none"
        style={{ fontFamily: 'Arial, sans-serif', fontSize: '14px', lineHeight: '1.6' }}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </div>
  );
};

const ResourcesDocuments: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>(defaultDocuments);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [showViewer, setShowViewer] = useState(false);
  const [editingDoc, setEditingDoc] = useState<Document | null>(null);
  const [editorContent, setEditorContent] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Folder organization
  const [folders, setFolders] = useState([
    { id: 'all', name: 'All Documents', icon: FileText, count: defaultDocuments.length },
    { id: 'administrative', name: 'Administrative', icon: Folder, count: defaultDocuments.filter(d => d.category === 'Administrative').length },
    { id: 'legislative', name: 'Legislative', icon: Folder, count: defaultDocuments.filter(d => d.category === 'Legislative').length },
    { id: 'permits', name: 'Permits', icon: Folder, count: defaultDocuments.filter(d => d.category === 'Permits').length },
    { id: 'cooperative', name: 'Cooperative', icon: Folder, count: defaultDocuments.filter(d => d.category === 'Cooperative').length },
    { id: 'tax', name: 'Tax', icon: Folder, count: defaultDocuments.filter(d => d.category === 'Tax').length },
    { id: 'financial', name: 'Financial', icon: Folder, count: defaultDocuments.filter(d => d.category === 'Financial').length },
  ]);
  const [selectedFolder, setSelectedFolder] = useState('all');
  const [showFolderPanel, setShowFolderPanel] = useState(true);

  const filteredDocs = documents.filter(doc => {
    const matchesSearch = 
      doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (doc.description && doc.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = filterCategory === 'All' || doc.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const handleViewDocument = (doc: Document) => {
    setSelectedDoc(doc);
    setEditorContent(doc.fullContent || '');
    setShowViewer(true);
    
    // For editable documents, open directly in edit mode
    if (doc.editable && doc.type === 'doc') {
      setEditingDoc(doc);
    }
  };

  const handleEditSave = () => {
    if (editingDoc) {
      const updatedDocs = documents.map(d => 
        d.id === editingDoc.id 
          ? { ...d, fullContent: editorContent, modifiedDate: new Date().toISOString().split('T')[0] }
          : d
      );
      setDocuments(updatedDocs);
      setEditingDoc(null);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce document?')) {
      setDocuments(prev => prev.filter(d => d.id !== id));
      if (selectedDoc?.id === id) {
        setSelectedDoc(null);
        setShowViewer(false);
      }
    }
  };

  const handleNewDocument = () => {
    const newDoc: Document = {
      id: Date.now().toString(),
      name: 'Nouveau_Document.doc',
      type: 'doc',
      category: 'Administrative',
      size: 0,
      uploadDate: new Date().toISOString().split('T')[0],
      modifiedDate: new Date().toISOString().split('T')[0],
      tags: ['new', 'document'],
      description: 'Nouveau document',
      editable: true,
      fullContent: '<h1>Titre du document</h1><p>Commencez à écrire ici...</p>'
    };
    setDocuments([newDoc, ...documents]);
    setSelectedDoc(newDoc);
    setEditorContent(newDoc.fullContent || '');
    setShowViewer(true);
    setEditingDoc(newDoc);
  };

  const handleExport = () => {
    const blob = new Blob([editorContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = selectedDoc?.name.replace('.doc', '.html') || 'document.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Documents Administratifs</h2>
          <p className="text-gray-500">Gestion des documents agricoles - Éthiopie</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowFolderPanel(!showFolderPanel)}
            className={`flex items-center gap-2 px-4 py-2.5 border rounded-xl transition-colors ${
              showFolderPanel ? 'bg-green-600 text-white border-green-600' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Folder className="w-4 h-4" />
            Dossiers
          </button>
          <button 
            onClick={handleNewDocument}
            className="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700"
          >
            <Plus className="w-4 h-4" />
            Nouveau Document
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Folder Sidebar */}
        {showFolderPanel && (
          <div className="w-64 shrink-0">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Folder className="w-5 h-5 text-purple-600" />
                Dossiers
              </h3>
              <div className="space-y-1">
                {folders.map(folder => {
                  const Icon = folder.icon;
                  return (
                    <button
                      key={folder.id}
                      onClick={() => {
                        setSelectedFolder(folder.id);
                        setFilterCategory(folder.id === 'all' ? 'All' : folder.name);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                        selectedFolder === folder.id
                          ? 'bg-green-50 text-green-700'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="flex-1 text-left text-sm">{folder.name}</span>
                      <span className={`text-xs ${selectedFolder === folder.id ? 'text-green-600' : 'text-gray-400'}`}>
                        {folder.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1">
          {/* Search and Filter */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher un document..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <div className="flex gap-1 border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2.5 ${viewMode === 'grid' ? 'bg-green-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                >
                  <Grid className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2.5 ${viewMode === 'list' ? 'bg-green-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                >
                  <List className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Documents Grid/List */}
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredDocs.map(doc => (
                <div
                  key={doc.id}
                  onClick={() => handleViewDocument(doc)}
                  className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow cursor-pointer group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="text-4xl">{typeIcons[doc.type]}</div>
                    {doc.editable && (
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                        Modifiable
                      </span>
                    )}
                  </div>
                  <h3 className="font-medium text-gray-900 text-sm mb-1 line-clamp-2 group-hover:text-green-600">
                    {doc.name.replace('.doc', '')}
                  </h3>
                  <p className="text-xs text-gray-500 mb-3">{doc.category}</p>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>{formatSize(doc.size)}</span>
                    <span>{doc.uploadDate}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Nom</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Catégorie</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Taille</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Date</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocs.map(doc => (
                    <tr
                      key={doc.id}
                      onClick={() => handleViewDocument(doc)}
                      className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{typeIcons[doc.type]}</span>
                          <div>
                            <p className="font-medium text-gray-900 text-sm">{doc.name}</p>
                            <p className="text-xs text-gray-500">{doc.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                          {doc.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">{formatSize(doc.size)}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{doc.uploadDate}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(doc.id);
                          }}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Document Viewer/Editor Modal */}
      {showViewer && selectedDoc && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{selectedDoc.name}</h3>
                <p className="text-sm text-gray-500">{selectedDoc.category} - {formatSize(selectedDoc.size)}</p>
              </div>
              <div className="flex items-center gap-2">
                {editingDoc && (
                  <>
                    <button
                      onClick={handleEditSave}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      <Save className="w-4 h-4" />
                      Enregistrer
                    </button>
                    <button
                      onClick={handleExport}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                      <Download className="w-4 h-4" />
                      Exporter
                    </button>
                  </>
                )}
                <button
                  onClick={() => {
                    setShowViewer(false);
                    setEditingDoc(null);
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            {/* Editor */}
            <div className="flex-1 overflow-auto p-6">
              <RichTextEditor
                content={editorContent}
                onChange={setEditorContent}
                readOnly={!editingDoc}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResourcesDocuments;
