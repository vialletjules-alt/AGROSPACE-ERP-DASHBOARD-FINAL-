import { useState, useRef, useEffect } from 'react';
import { 
  FileText, Search, Folder, File, Download, Upload, 
  Eye, Trash2, MoreVertical, Plus, Filter, Grid, List as ListIcon,
  Calendar, Tag, Clock, Edit2, Save, X, FolderPlus, Share2,
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight,
  List, ListOrdered, Type, Highlighter, Undo, Redo,
  ChevronDown, ChevronRight, Maximize2, Minimize2,
  Image, Link, Table, FileJson, FileSpreadsheet, FileImage,
  FileArchive, Clock3, Star, Archive, Copy, Scissors, Clipboard,
  Settings, HelpCircle, LogOut, User, Check, AlertCircle,
  MoreHorizontal, DownloadCloud, UploadCloud, RefreshCw,
  Grid3x3, PanelLeft, PanelRight, PanelBottom, PanelTop,
  WholeWord, Pilcrow, RemoveFormatting, Eraser,
  RotateCw, RotateCcw, SaveAll, FilePlus, FileEdit,
  Printer, EyeOff, Maximize, Minimize, Lock, Unlock,
  BookOpen, BookMarked, Layers, Hash, Sigma, PieChart,
  LineChart, BarChart, Sparkles, Palette, Wand2, Brush,
  ArrowLeft, FolderInput
} from 'lucide-react';

// Improved Types
interface ResourceDocument {
  id: string;
  name: string;
  type: 'pdf' | 'doc' | 'xlsx' | 'img' | 'other';
  category: string;
  size: number;
  uploadDate: string;
  modifiedDate: string;
  tags: string[];
  description?: string;
  starred?: boolean;
  archived?: boolean;
  version: number;
  author?: string;
  fullContent?: string;
  thumbnail?: string;
  lastModifiedBy?: string;
  comments?: Comment[];
  sharing?: SharingSettings;
  encryption?: EncryptionSettings;
  folder?: string;
}

interface Comment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  date: string;
  resolved?: boolean;
}

interface SharingSettings {
  shared: boolean;
  sharedWith: string[];
  sharedLink?: string;
  permissions: 'view' | 'edit' | 'comment';
}

interface EncryptionSettings {
  encrypted: boolean;
  password?: string;
  encryptedFields?: string[];
}

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
  icon?: React.ReactNode;
}

interface EditorHistory {
  content: string;
  timestamp: number;
  type: 'text' | 'format' | 'insert' | 'delete';
}

// Initial data
const defaultDocuments: ResourceDocument[] = [
  {
    id: 'copy-1',
    name: 'Copy of Agricultural Land Property Certificate.doc',
    type: 'doc',
    category: 'Administrative',
    size: 2500000,
    uploadDate: '2024-01-10',
    modifiedDate: '2024-01-15',
    tags: ['certificate', 'land', 'property', 'important'],
    description: 'Agricultural Land Property Certificate - Ethiopia',
    starred: false,
    version: 1,
    author: 'Ministry of Agriculture',
    lastModifiedBy: 'Admin User',
    fullContent: `<h1 style="text-align: center;">LAND PROPERTY CERTIFICATE</h1>
<h2 style="text-align: center;">Ministry of Agriculture of Ethiopia</h2>
<hr>
<p><strong>Certificate Number :</strong> LPC-2024-001</p>
<p><strong>Issue Date :</strong> 15 January 2024</p>
<p><strong>Valid Until :</strong> 15 January 2034</p>
<hr>
<h3>OWNER INFORMATION</h3>
<p><strong>Full Name :</strong> _________________________________</p>
<p><strong>Identification Number :</strong> ______________________</p>
<p><strong>Address :</strong> _______________________________________</p>
<p><strong>Phone :</strong> _____________________________________</p>
<hr>
<h3>PLOT DESCRIPTION</h3>
<p><strong>Region :</strong> Oromia</p>
<p><strong>Zone :</strong> Bale</p>
<p><strong>Woreda :</strong> Goba</p>
<p><strong>Total Area :</strong> _________ hectares</p>
<p><strong>GPS Coordinates :</strong> ______________________________</p>
<hr>
<h3>AUTHORIZED CROPS</h3>
<ul>
  <li>Teff</li>
  <li>Maize</li>
  <li>Wheat</li>
  <li>Legumes</li>
</ul>
<hr>
<p style="text-align: center;"><strong>REGIONAL DIRECTOR SIGNATURE</strong></p>
<p style="text-align: center;">_________________________</p>`,
    comments: [],
    sharing: {
      shared: false,
      sharedWith: [],
      permissions: 'view'
    },
    encryption: {
      encrypted: false
    },
    folder: 'Administrative'
  },
  {
    id: '1',
    name: 'Agricultural Land Property Certificate.doc',
    type: 'doc',
    category: 'Administrative',
    size: 2500000,
    uploadDate: '2024-01-10',
    modifiedDate: '2024-01-15',
    tags: ['certificate', 'land', 'property', 'important'],
    description: 'Agricultural Land Property Certificate - Ethiopia',
    starred: true,
    version: 5,
    author: 'Ministry of Agriculture',
    lastModifiedBy: 'Admin User',
    fullContent: `<h1 style="text-align: center;">LAND PROPERTY CERTIFICATE</h1>
<h2 style="text-align: center;">Ministry of Agriculture of Ethiopia</h2>
<hr>
<p><strong>Certificate Number :</strong> LPC-2024-001</p>
<p><strong>Issue Date :</strong> 15 January 2024</p>
<p><strong>Valid Until :</strong> 15 January 2034</p>
<hr>
<h3>OWNER INFORMATION</h3>
<p><strong>Full Name :</strong> _________________________________</p>
<p><strong>Identification Number :</strong> ______________________</p>
<p><strong>Address :</strong> _______________________________________</p>
<p><strong>Phone :</strong> _____________________________________</p>
<hr>
<h3>PLOT DESCRIPTION</h3>
<p><strong>Region :</strong> Oromia</p>
<p><strong>Zone :</strong> Bale</p>
<p><strong>Woreda :</strong> Goba</p>
<p><strong>Total Area :</strong> _________ hectares</p>
<p><strong>GPS Coordinates :</strong> ______________________________</p>
<hr>
<h3>AUTHORIZED CROPS</h3>
<ul>
  <li>Teff</li>
  <li>Maize</li>
  <li>Wheat</li>
  <li>Legumes</li>
</ul>
<hr>
<p style="text-align: center;"><strong>REGIONAL DIRECTOR SIGNATURE</strong></p>
<p style="text-align: center;">_________________________</p>`,
    comments: [],
    sharing: {
      shared: false,
      sharedWith: [],
      permissions: 'view'
    },
    encryption: {
      encrypted: false
    },
    folder: 'Administrative'
  },
  {
    id: '2',
    name: 'Seasonal_Crop_Plan_2024.xlsx',
    type: 'xlsx',
    category: 'Planning',
    size: 1700000,
    uploadDate: '2024-01-12',
    modifiedDate: '2024-01-14',
    tags: ['planning', 'crops', 'seasonal'],
    description: 'Seasonal Crop Plan 2024',
    version: 3,
    starred: true,
    author: 'Agricultural Department',
    folder: 'Planning'
  },
  {
    id: '3',
    name: 'Harvest_Report_2023.pdf',
    type: 'pdf',
    category: 'Reports',
    size: 3100000,
    uploadDate: '2023-12-20',
    modifiedDate: '2024-01-05',
    tags: ['harvest', 'report', 'annual'],
    description: 'Annual Harvest Report 2023',
    version: 2,
    author: 'Statistics Office',
    folder: 'Reports'
  },
  {
    id: '4',
    name: 'Fertilizer_Subsidy_Request.doc',
    type: 'doc',
    category: 'Administrative',
    size: 1400000,
    uploadDate: '2024-01-08',
    modifiedDate: '2024-01-09',
    tags: ['subsidy', 'fertilizer', 'request'],
    description: "Fertilizer Subsidy Request",
    starred: true,
    version: 4,
    author: 'Farmer Cooperative',
    fullContent: `<h1 style="text-align: center;">FERTILIZER SUBSIDY REQUEST</h1>
<h2 style="text-align: center;">Agricultural Input Program 2024</h2>
<hr>
<p><strong>Request Number :</strong> FSR-2024-045</p>
<p><strong>Date :</strong> 8 January 2024</p>
<hr>
<h3>APPLICANT INFORMATION</h3>
<p><strong>Farm Name :</strong> ______________________________</p>
<p><strong>Owner Name :</strong> ______________________________</p>
<p><strong>Full Address :</strong> ________________________________</p>
<p><strong>Phone :</strong> ________________________________________</p>
<p><strong>Email :</strong> ____________________________________________</p>
<hr>
<h3>REQUEST DETAILS</h3>
<table border="1" style="width: 100%; border-collapse: collapse;">
  <thead>
    <tr>
      <th>Fertilizer Type</th>
      <th>Quantity (kg)</th>
      <th>Unit Price (ETB)</th>
      <th>Total Amount (ETB)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Urea</td>
      <td>__________</td>
      <td>__________</td>
      <td>__________</td>
    </tr>
    <tr>
      <td>DAP</td>
      <td>__________</td>
      <td>__________</td>
      <td>__________</td>
    </tr>
    <tr>
      <td>NPS</td>
      <td>__________</td>
      <td>__________</td>
      <td>__________</td>
    </tr>
    <tr>
      <td colspan="3" style="text-align: right;"><strong>TOTAL :</strong></td>
      <td>__________</td>
    </tr>
  </tbody>
</table>
<hr>
<h3>JUSTIFICATION</h3>
<p>Area to be fertilized : _________ hectares</p>
<p>Crop type : _________________________________</p>
<p>Soil analysis attached : ☐ Yes ☐ No</p>
<hr>
<h3>COMMITMENTS</h3>
<ol>
  <li>Use fertilizers according to agronomic recommendations</li>
  <li>Respect application dates</li>
  <li>Keep usage records</li>
  <li>Allow inspections</li>
</ol>
<hr>
<p style="text-align: center;"><strong>APPLICANT SIGNATURE</strong></p>
<p style="text-align: center;">Date : _____________ Signature : _____________</p>
<p style="text-align: center;"><em>Local administration stamp</em></p>`,
    folder: 'Administrative'
  },
  {
    id: 'ljjl-1',
    name: 'Agricultural_Document.doc',
    type: 'doc',
    category: 'Planning',
    size: 0,
    uploadDate: new Date().toISOString().split('T')[0],
    modifiedDate: new Date().toISOString().split('T')[0],
    tags: ['planning', 'document'],
    description: `Document created on ${new Date().toLocaleDateString()}`,
    version: 1,
    author: 'Current User',
    lastModifiedBy: 'Current User',
    fullContent: `<h1 style="text-align: center;">LJJL Document</h1>
<h2 style="text-align: center;">Agricultural Document</h2>
<hr>
<p><strong>Creation date :</strong> ${new Date().toLocaleDateString()}</p>
<p><strong>Author :</strong> Current User</p>
<p><strong>Category :</strong> Planning</p>
<hr>
<h3>Content</h3>
<p>Start writing your document here...</p>
<p><br></p>
<h3>Additional information</h3>
<ul>
  <li>Tags : None</li>
  <li>Version : 1</li>
</ul>`,
    comments: [],
    sharing: {
      shared: false,
      sharedWith: [],
      permissions: 'view'
    },
    encryption: {
      encrypted: false
    },
    folder: 'Planning'
  }
];

// Toast Component with glassmorphism
const ToastComponent: React.FC<{ toast: Toast; onClose: (id: string) => void }> = ({ toast, onClose }) => {
  useEffect(() => {
    if (toast.duration !== 0) {
      const timer = setTimeout(() => {
        onClose(toast.id);
      }, toast.duration || 3000);
      return () => clearTimeout(timer);
    }
  }, [toast, onClose]);

  const bgColors = {
    success: 'bg-linear-to-r from-emerald-500/90 to-teal-500/90',
    error: 'bg-linear-to-r from-rose-500/90 to-pink-500/90',
    info: 'bg-linear-to-r from-blue-500/90 to-indigo-500/90',
    warning: 'bg-linear-to-r from-amber-500/90 to-orange-500/90'
  };

  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    success: Check,
    error: AlertCircle,
    info: AlertCircle,
    warning: AlertCircle
  };

  const IconComponent = (toast.icon || iconMap[toast.type]) as React.ComponentType<{ className?: string }>;

  return (
    <div className={`
      fixed bottom-4 right-4 flex items-center gap-3 px-4 py-3 rounded-2xl
      backdrop-blur-xl border border-white/20 shadow-2xl
      text-white animate-slideIn z-20010
      ${bgColors[toast.type]}
    `}>
      <IconComponent className="w-5 h-5" />
      <span className="text-sm font-medium">{toast.message}</span>
      <button onClick={() => onClose(toast.id)} className="ml-4 hover:bg-white/20 rounded-lg p-1 transition-colors">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

// Modal with glassmorphism
const GlassModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
}> = ({ isOpen, onClose, title, children, className = '' }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />
      <div className={`
        relative bg-white/80 backdrop-blur-xl rounded-3xl 
        border border-white/30 shadow-2xl p-6 max-w-lg w-full
        animate-scaleIn ${className}
      `}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-black/5 rounded-xl transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

// Professional Editor with improved design
const ProfessionalEditor: React.FC<{
  content: string;
  onChange: (content: string) => void;
  documentName: string;
  onSave: () => void;
  onClose: () => void;
  document?: ResourceDocument;
}> = ({ content, onChange, documentName, onSave, onClose, document }) => {
  const [showSidebar, setShowSidebar] = useState(false);
  const [showRuler, setShowRuler] = useState(true);
  const [zoom, setZoom] = useState(100);
  const editorRef = useRef<HTMLDivElement>(null);
  const [history, setHistory] = useState<EditorHistory[]>([{ content, timestamp: Date.now(), type: 'text' }]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [savedContent, setSavedContent] = useState(content);
  const [showFindReplace, setShowFindReplace] = useState(false);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [showPageSetup, setShowPageSetup] = useState(false);
  const [pageMargins, setPageMargins] = useState({ top: 2.54, bottom: 2.54, left: 2.54, right: 2.54 });
  const [pageSize, setPageSize] = useState('A4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [fontFamily, setFontFamily] = useState('Arial');
  const [fontSize, setFontSize] = useState('12');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [textColor, setTextColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [showTableCreator, setShowTableCreator] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>(document?.comments || []);
  const [newComment, setNewComment] = useState('');
  const [showSharing, setShowSharing] = useState(false);
  const [sharingSettings, setSharingSettings] = useState<SharingSettings>(
    document?.sharing || { shared: false, sharedWith: [], permissions: 'view' }
  );
  const [showEncryption, setShowEncryption] = useState(false);
  const [encryptionSettings, setEncryptionSettings] = useState<EncryptionSettings>(
    document?.encryption || { encrypted: false }
  );
  const [encryptionPassword, setEncryptionPassword] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [showStats, setShowStats] = useState(false);
  const [currentFont, setCurrentFont] = useState('Arial');
  const [currentFontSize, setCurrentFontSize] = useState('12');
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [alignment, setAlignment] = useState<'left' | 'center' | 'right' | 'justify'>('left');
  const [showInsertMenu, setShowInsertMenu] = useState(false);
  const [showFormatMenu, setShowFormatMenu] = useState(false);
  const [showSaveToFolderModal, setShowSaveToFolderModal] = useState(false);
  const [selectedFolderForSave, setSelectedFolderForSave] = useState('');

  // Auto-save
  useEffect(() => {
    const autoSave = setInterval(() => {
      if (editorRef.current?.innerHTML !== savedContent) {
        onSave();
        setSavedContent(editorRef.current?.innerHTML || '');
      }
    }, 30000);
    return () => clearInterval(autoSave);
  }, [savedContent, onSave]);

  // Initialize content
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== content) {
      editorRef.current.innerHTML = content;
      updateWordCount();
    }
  }, []);

  // Update statistics
  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const parent = selection.getRangeAt(0).commonAncestorContainer;
        if (parent.nodeType === Node.ELEMENT_NODE) {
          const element = parent as HTMLElement;
          setIsBold((window.document as any).queryCommandState?.('bold') || false);
          setIsItalic((window.document as any).queryCommandState?.('italic') || false);
          setIsUnderline((window.document as any).queryCommandState?.('underline') || false);
        }
      }
    };

    (window.document as any).addEventListener('selectionchange', handleSelectionChange);
    return () => (window.document as any).removeEventListener('selectionchange', handleSelectionChange);
  }, []);

  const updateWordCount = () => {
    const text = editorRef.current?.innerText || '';
    setWordCount(text.trim().split(/\s+/).filter(w => w.length > 0).length);
    setCharCount(text.length);
  };

  const execCommand = (command: string, value?: string) => {
    try {
      (window.document as any).execCommand(command, false, value);
    } catch (e) {
      console.warn('execCommand failed:', e);
    }
    editorRef.current?.focus();
    const newContent = editorRef.current?.innerHTML || '';
    onChange(newContent);
    updateWordCount();
    
    // History
    setHistory(prev => [...prev.slice(0, historyIndex + 1), { 
      content: newContent, 
      timestamp: Date.now(), 
      type: command.includes('format') ? 'format' : 'text' 
    }]);
    setHistoryIndex(prev => prev + 1);

    // Update formatting states
    setIsBold((window.document as any).queryCommandState?.('bold') || false);
    setIsItalic((window.document as any).queryCommandState?.('italic') || false);
    setIsUnderline((window.document as any).queryCommandState?.('underline') || false);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(prev => prev - 1);
      if (editorRef.current) {
        editorRef.current.innerHTML = history[historyIndex - 1].content;
        onChange(history[historyIndex - 1].content);
        updateWordCount();
      }
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(prev => prev + 1);
      if (editorRef.current) {
        editorRef.current.innerHTML = history[historyIndex + 1].content;
        onChange(history[historyIndex + 1].content);
        updateWordCount();
      }
    }
  };

  const handleFindReplace = () => {
    if (!findText) return;
    const content = editorRef.current?.innerHTML || '';
    const regex = new RegExp(findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    const newContent = content.replace(regex, replaceText);
    if (editorRef.current) {
      editorRef.current.innerHTML = newContent;
      onChange(newContent);
      updateWordCount();
    }
  };

  const insertTable = () => {
    let tableHTML = '<table class="border-collapse w-full my-4">';
    for (let i = 0; i < tableRows; i++) {
      tableHTML += '<tr>';
      for (let j = 0; j < tableCols; j++) {
        tableHTML += '<td class="border border-gray-300 p-2">&nbsp;</td>';
      }
      tableHTML += '</tr>';
    }
    tableHTML += '</table>';
    execCommand('insertHTML', tableHTML);
    setShowTableCreator(false);
  };

  const insertImage = () => {
    const input = (window.document as any).createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const imgHTML = `<img src="${e.target?.result}" alt="${file.name}" class="max-w-full h-auto my-4" />`;
          execCommand('insertHTML', imgHTML);
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const insertLink = () => {
    const url = prompt("Enter the URL:", "https://");
    if (url) {
      const selection = window.getSelection()?.toString();
      if (selection) {
        execCommand('createLink', url);
      } else {
        const linkHTML = `<a href="${url}" target="_blank">${url}</a>`;
        execCommand('insertHTML', linkHTML);
      }
    }
  };

  const insertEquation = () => {
    const equation = prompt("Enter your equation (e.g., a² + b² = c²):", "");
    if (equation) {
      const eqHTML = `<div class="equation my-4 p-2 bg-gray-50 rounded-lg font-mono">${equation}</div>`;
      execCommand('insertHTML', eqHTML);
    }
  };

  const insertChart = (type: 'bar' | 'line' | 'pie') => {
    const chartHTML = `
      <div class="chart-placeholder my-4 p-4 bg-gray-50 rounded-lg text-center border-2 border-dashed border-gray-300">
        <div class="flex justify-center gap-8 mb-2">
          ${type === 'bar' ? Array(5).fill(0).map((_, i) => 
            `<div class="w-8 bg-blue-500" style="height: ${Math.random() * 100 + 20}px"></div>`
          ).join('') : ''}
          ${type === 'line' ? '<svg width="200" height="100"><polyline points="0,80 40,60 80,90 120,30 160,70 200,50" stroke="blue" fill="none"/></svg>' : ''}
          ${type === 'pie' ? '<svg width="100" height="100"><circle cx="50" cy="50" r="40" fill="#f00"/><circle cx="50" cy="50" r="40" fill="#0f0" transform="rotate(120 50 50)"/><circle cx="50" cy="50" r="40" fill="#00f" transform="rotate(240 50 50)"/></svg>' : ''}
        </div>
        <p class="text-sm text-gray-500">${type.charAt(0).toUpperCase() + type.slice(1)} chart - Click to edit</p>
      </div>
    `;
    execCommand('insertHTML', chartHTML);
  };

  const insertSignature = () => {
    const signatureHTML = `
      <div class="signature-field my-4 p-4 border-2 border-dashed border-gray-300 rounded-lg text-center">
        <p class="text-sm text-gray-500 mb-2">Signature :</p>
        <div class="h-16 bg-gray-50 flex items-center justify-center">
          <span class="text-gray-400">[Click to sign]</span>
        </div>
        <p class="text-xs text-gray-400 mt-2">Date: ${new Date().toLocaleDateString()}</p>
      </div>
    `;
    execCommand('insertHTML', signatureHTML);
  };

  const insertDatePicker = () => {
    const dateHTML = `
      <input type="date" value="${new Date().toISOString().split('T')[0]}" 
             class="border rounded px-2 py-1 my-2" />
    `;
    execCommand('insertHTML', dateHTML);
  };

  const insertCheckbox = () => {
    const checkboxHTML = `
      <label class="flex items-center gap-2 my-2">
        <input type="checkbox" class="rounded text-green-600" />
        <span>Option</span>
      </label>
    `;
    execCommand('insertHTML', checkboxHTML);
  };

  const insertRadio = () => {
    const radioHTML = `
      <label class="flex items-center gap-2 my-2">
        <input type="radio" name="radio-group" class="text-green-600" />
        <span>Choice 1</span>
      </label>
      <label class="flex items-center gap-2 my-2">
        <input type="radio" name="radio-group" class="text-green-600" />
        <span>Choice 2</span>
      </label>
    `;
    execCommand('insertHTML', radioHTML);
  };

  const insertDropdown = () => {
    const dropdownHTML = `
      <select class="border rounded px-3 py-1 my-2">
        <option>Option 1</option>
        <option>Option 2</option>
        <option>Option 3</option>
      </select>
    `;
    execCommand('insertHTML', dropdownHTML);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow && editorRef.current) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${documentName}</title>
            <style>
              body { 
                font-family: ${fontFamily}, sans-serif; 
                margin: 2.54cm;
                line-height: 1.6;
              }
              table { border-collapse: collapse; width: 100%; }
              td, th { border: 1px solid #ddd; padding: 8px; }
              h1 { color: #2b5797; }
              h2 { color: #2b5797; }
              @media print {
                .no-print { display: none; }
              }
            </style>
          </head>
          <body>${editorRef.current.innerHTML}</body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const handleExport = (format: 'html' | 'txt' | 'pdf' | 'docx') => {
    const content = editorRef.current?.innerHTML || '';
    
    if (format === 'html') {
      const blob = new Blob([`<!DOCTYPE html>
<html>
<head>
  <title>${documentName}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 2.54cm; line-height: 1.6; }
    table { border-collapse: collapse; width: 100%; }
    td, th { border: 1px solid #ddd; padding: 8px; }
  </style>
</head>
<body>
${content}
</body>
</html>`], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = (window.document as any).createElement('a');
      a.href = url;
      a.download = documentName.replace('.doc', '.html');
      a.click();
      URL.revokeObjectURL(url);
    } else if (format === 'txt') {
      const temp = (window.document as any).createElement('div');
      temp.innerHTML = content;
      const text = temp.textContent || temp.innerText || '';
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = (window.document as any).createElement('a');
      a.href = url;
      a.download = documentName.replace('.doc', '.txt');
      a.click();
      URL.revokeObjectURL(url);
    } else if (format === 'docx') {
      // Simulated DOCX export
      addToast("DOCX export simulated - Feature to implement", "info");
    }
  };

  const addComment = () => {
    if (!newComment.trim()) return;
    
    const comment: Comment = {
      id: Date.now().toString(),
      userId: 'current-user',
      userName: 'Current User',
      content: newComment,
      date: new Date().toISOString(),
      resolved: false
    };
    
    setComments([...comments, comment]);
    setNewComment('');
    addToast("Comment added", "success");
  };

  const addToast = (message: string, type: Toast['type'] = 'info') => {
    console.log(`Toast: ${type} - ${message}`);
  };

  const toggleEncryption = () => {
    if (!encryptionSettings.encrypted && encryptionPassword) {
      setEncryptionSettings({
        encrypted: true,
        password: encryptionPassword,
        encryptedFields: ['content']
      });
      addToast("Document encrypted", "success");
    } else {
      setEncryptionSettings({ encrypted: false });
      addToast("Encryption disabled", "info");
    }
    setShowEncryption(false);
  };

  const updateSharing = (email: string, permissions: SharingSettings['permissions']) => {
    const updated = { ...sharingSettings };
    if (!updated.sharedWith.includes(email)) {
      updated.sharedWith = [...updated.sharedWith, email];
      updated.shared = true;
      updated.permissions = permissions;
      setSharingSettings(updated);
      addToast(`Shared with ${email}`, "success");
    }
  };

  const handleSaveToFolder = () => {
    if (selectedFolderForSave) {
      addToast(`Document saved to ${selectedFolderForSave} folder`, 'success');
      setShowSaveToFolderModal(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-100 flex flex-col z-20000">
      {/* Title Bar - White background with gray border */}
      <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between shrink-0 z-50">
        <div className="flex items-center gap-3">
          <button 
            onClick={onClose} 
            className="p-2 bg-white hover:bg-gray-100 rounded-xl text-gray-800 border border-gray-200 shadow-sm transition-all"
            title="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <FileText className="w-5 h-5 text-gray-800" />
          <span className="font-semibold text-gray-800">{documentName}</span>
          <span className="text-xs px-2 py-1 bg-gray-200 rounded-full text-gray-600">
            v{document?.version || 1}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-gray-100 rounded-xl text-gray-800 transition-all"
            title="Back to documents"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setShowSidebar(!showSidebar)} 
            className="p-2 hover:bg-gray-100 rounded-xl text-gray-800 transition-all"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setShowRuler(!showRuler)} 
            className="p-2 hover:bg-gray-100 rounded-xl text-gray-800 transition-all"
          >
            <Pilcrow className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setShowSaveToFolderModal(true)}
            className="p-2 hover:bg-gray-100 rounded-xl text-gray-800 transition-all"
            title="Save to folder"
          >
            <Folder className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Ribbon toolbar with glassmorphism - Fixed at top - White background */}
      <div className="bg-white border-b border-gray-200 p-2 fixed top-0 left-0 right-0 z-50 shadow-md">
        {/* Ribbon tabs - Supprimés comme demandé */}
        <div className="flex gap-1 mb-2">
          {/* Tabs supprimés */}
        </div>

        {/* Tool groups */}
        <div className="flex flex-wrap gap-4">
          {/* Clipboard */}
          <div className="flex items-center gap-1 border-r border-gray-300 pr-3">
            <button 
              onClick={() => {
                navigator.clipboard.readText().then(text => {
                  if (text) execCommand('insertText', text);
                }).catch(() => {
                  execCommand('paste');
                });
              }}
              className="p-2 hover:bg-gray-100 rounded-xl text-gray-800 transition-all group relative"
            >
              <Clipboard className="w-4 h-4" />
              <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                Paste
              </span>
            </button>
            <button 
              onClick={() => execCommand('cut')}
              className="p-2 hover:bg-gray-100 rounded-xl text-gray-800 transition-all group relative"
            >
              <Scissors className="w-4 h-4" />
              <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                Cut
              </span>
            </button>
            <button 
              onClick={() => execCommand('copy')}
              className="p-2 hover:bg-gray-100 rounded-xl text-gray-800 transition-all group relative"
            >
              <Copy className="w-4 h-4" />
              <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                Copy
              </span>
            </button>
            <button 
              onClick={() => execCommand('removeFormat')}
              className="p-2 hover:bg-gray-100 rounded-xl text-gray-800 transition-all group relative"
            >
              <Eraser className="w-4 h-4" />
              <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                Clear format
              </span>
            </button>
          </div>

          {/* Font */}
          <div className="flex items-center gap-1 border-r border-gray-300 pr-3">
            <select 
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
              className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-800 text-sm w-36"
            >
              <option value="Arial" className="bg-white">Arial</option>
              <option value="Times New Roman" className="bg-white">Times New Roman</option>
              <option value="Calibri" className="bg-white">Calibri</option>
              <option value="Helvetica" className="bg-white">Helvetica</option>
              <option value="Georgia" className="bg-white">Georgia</option>
              <option value="Courier New" className="bg-white">Courier New</option>
            </select>
            <select 
              value={fontSize}
              onChange={(e) => setFontSize(e.target.value)}
              className="px-2 py-1.5 bg-white border border-gray-300 rounded-lg text-gray-800 text-sm w-16"
            >
              {[8,9,10,11,12,14,16,18,20,22,24,26,28,32,36,40,48,56,64,72].map(s => (
                <option key={s} value={s} className="bg-white">{s}</option>
              ))}
            </select>
            <button 
              onClick={() => execCommand('bold')}
              className={`p-2 ${isBold ? 'bg-gray-200' : 'hover:bg-gray-100'} rounded-xl text-gray-800 transition-all`}
            >
              <Bold className="w-4 h-4" />
            </button>
            <button 
              onClick={() => execCommand('italic')}
              className={`p-2 ${isItalic ? 'bg-gray-200' : 'hover:bg-gray-100'} rounded-xl text-gray-800 transition-all`}
            >
              <Italic className="w-4 h-4" />
            </button>
            <button 
              onClick={() => execCommand('underline')}
              className={`p-2 ${isUnderline ? 'bg-gray-200' : 'hover:bg-gray-100'} rounded-xl text-gray-800 transition-all`}
            >
              <Underline className="w-4 h-4" />
            </button>
            <div className="relative">
              <button 
                onClick={() => setShowColorPicker(!showColorPicker)}
                className="p-2 hover:bg-gray-100 rounded-xl text-gray-800 transition-all"
                style={{ color: textColor }}
              >
                <Type className="w-4 h-4" />
              </button>
              {showColorPicker && (
                <div className="absolute top-full left-0 mt-2 p-4 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 z-10">
                  <div className="grid grid-cols-8 gap-2 mb-3">
                    {['#000000','#FF0000','#00FF00','#0000FF','#FFFF00','#FF00FF','#00FFFF','#FFFFFF'].map(color => (
                      <button
                        key={color}
                        onClick={() => {
                          execCommand('foreColor', color);
                          setTextColor(color);
                          setShowColorPicker(false);
                        }}
                        className="w-6 h-6 rounded-lg border border-white/20 hover:scale-110 transition-transform"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-8 gap-2">
                    {['#808080','#800000','#808000','#008000','#800080','#008080','#000080','#C0C0C0'].map(color => (
                      <button
                        key={color}
                        onClick={() => {
                          execCommand('foreColor', color);
                          setTextColor(color);
                          setShowColorPicker(false);
                        }}
                        className="w-6 h-6 rounded-lg border border-white/20 hover:scale-110 transition-transform"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Alignment */}
          <div className="flex items-center gap-1 border-r border-gray-300 pr-3">
            <button 
              onClick={() => execCommand('justifyLeft')}
              className={`p-2 ${alignment === 'left' ? 'bg-gray-200' : 'hover:bg-gray-100'} rounded-xl text-gray-800 transition-all`}
            >
              <AlignLeft className="w-4 h-4" />
            </button>
            <button 
              onClick={() => execCommand('justifyCenter')}
              className={`p-2 ${alignment === 'center' ? 'bg-gray-200' : 'hover:bg-gray-100'} rounded-xl text-gray-800 transition-all`}
            >
              <AlignCenter className="w-4 h-4" />
            </button>
            <button 
              onClick={() => execCommand('justifyRight')}
              className={`p-2 ${alignment === 'right' ? 'bg-gray-200' : 'hover:bg-gray-100'} rounded-xl text-gray-800 transition-all`}
            >
              <AlignRight className="w-4 h-4" />
            </button>
            <button 
              onClick={() => execCommand('justifyFull')}
              className="p-2 hover:bg-gray-100 rounded-xl text-gray-800 transition-all"
            >
              <WholeWord className="w-4 h-4" />
            </button>
          </div>

          {/* Lists */}
          <div className="flex items-center gap-1 border-r border-gray-300 pr-3">
            <button onClick={() => execCommand('insertUnorderedList')} className="p-2 hover:bg-gray-100 rounded-xl text-gray-800">
              <List className="w-4 h-4" />
            </button>
            <button onClick={() => execCommand('insertOrderedList')} className="p-2 hover:bg-gray-100 rounded-xl text-gray-800">
              <ListOrdered className="w-4 h-4" />
            </button>
            <button onClick={() => execCommand('outdent')} className="p-2 hover:bg-gray-100 rounded-xl text-gray-800">
              <ChevronRight className="w-4 h-4 rotate-180" />
            </button>
            <button onClick={() => execCommand('indent')} className="p-2 hover:bg-gray-100 rounded-xl text-gray-800">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Insert */}
          <div className="flex items-center gap-1 border-r border-gray-300 pr-3">
            <button 
              onClick={() => setShowTableCreator(true)}
              className="p-2 hover:bg-gray-100 rounded-xl text-gray-800 group relative"
            >
              <Table className="w-4 h-4" />
              <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                Table
              </span>
            </button>
            <button 
              onClick={insertImage}
              className="p-2 hover:bg-gray-100 rounded-xl text-gray-800 group relative"
            >
              <Image className="w-4 h-4" />
              <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                Image
              </span>
            </button>
            <button 
              onClick={insertLink}
              className="p-2 hover:bg-gray-100 rounded-xl text-gray-800 group relative"
            >
              <Link className="w-4 h-4" />
              <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                Link
              </span>
            </button>
            <div className="relative">
              <button 
                onClick={() => setShowInsertMenu(!showInsertMenu)}
                className="p-2 hover:bg-gray-100 rounded-xl text-gray-800"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
              {showInsertMenu && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-2xl border border-gray-200 p-2 z-10 shadow-xl">
                  <button onClick={insertEquation} className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-xl text-gray-800 text-sm flex items-center gap-2">
                    <Sigma className="w-4 h-4" /> Equation
                  </button>
                  <button onClick={() => insertChart('bar')} className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-xl text-gray-800 text-sm flex items-center gap-2">
                    <BarChart className="w-4 h-4" /> Bar chart
                  </button>
                  <button onClick={() => insertChart('line')} className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-xl text-gray-800 text-sm flex items-center gap-2">
                    <LineChart className="w-4 h-4" /> Line chart
                  </button>
                  <button onClick={() => insertChart('pie')} className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-xl text-gray-800 text-sm flex items-center gap-2">
                    <PieChart className="w-4 h-4" /> Pie chart
                  </button>
                  <button onClick={insertSignature} className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-xl text-gray-800 text-sm flex items-center gap-2">
                    <Brush className="w-4 h-4" /> Signature
                  </button>
                  <button onClick={insertDatePicker} className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-xl text-gray-800 text-sm flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> Date picker
                  </button>
                  <button onClick={insertCheckbox} className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-xl text-gray-800 text-sm flex items-center gap-2">
                    <Check className="w-4 h-4" /> Checkbox
                  </button>
                  <button onClick={insertRadio} className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-xl text-gray-800 text-sm flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full border-2 border-white" /> Radio
                  </button>
                  <button onClick={insertDropdown} className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-xl text-gray-800 text-sm flex items-center gap-2">
                    <ChevronDown className="w-4 h-4" /> Dropdown
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* History */}
          <div className="flex items-center gap-1 border-r border-gray-300 pr-3">
            <button onClick={handleUndo} className="p-2 hover:bg-gray-100 rounded-xl text-gray-800">
              <Undo className="w-4 h-4" />
            </button>
            <button onClick={handleRedo} className="p-2 hover:bg-gray-100 rounded-xl text-gray-800">
              <Redo className="w-4 h-4" />
            </button>
          </div>

          {/* Additional tools */}
          <div className="flex items-center gap-1">
            <button onClick={handlePrint} className="p-2 hover:bg-gray-100 rounded-xl text-gray-800">
              <Printer className="w-4 h-4" />
            </button>
            <button onClick={() => handleExport('html')} className="p-2 hover:bg-gray-100 rounded-xl text-gray-800">
              <Download className="w-4 h-4" />
            </button>
            <button onClick={() => setShowFindReplace(true)} className="p-2 hover:bg-gray-100 rounded-xl text-gray-800">
              <Search className="w-4 h-4" />
            </button>
            <button onClick={() => setShowPageSetup(true)} className="p-2 hover:bg-gray-100 rounded-xl text-gray-800">
              <Settings className="w-4 h-4" />
            </button>
            <button onClick={() => setShowComments(true)} className="p-2 hover:bg-gray-100 rounded-xl text-gray-800">
              <FileText className="w-4 h-4" />
            </button>
            <button onClick={() => setShowSharing(true)} className="p-2 hover:bg-gray-100 rounded-xl text-gray-800">
              <Share2 className="w-4 h-4" />
            </button>
            <button onClick={() => setShowEncryption(true)} className="p-2 hover:bg-gray-100 rounded-xl text-gray-800">
              {encryptionSettings.encrypted ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
            </button>
            <button onClick={() => setShowStats(!showStats)} className="p-2 hover:bg-gray-100 rounded-xl text-gray-800">
              <Layers className="w-4 h-4" />
            </button>
          </div>

          {/* Close button - Red capsule on far right */}
          <div className="ml-auto flex items-center">
            <button 
              onClick={onClose} 
              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-full transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
              title="Close editor"
            >
              <X className="w-4 h-4" />
              <span className="text-sm font-medium">Close</span>
            </button>
          </div>
        </div>
      </div>

      {/* Ruler */}
      {showRuler && (
        <div className="h-6 bg-gray-50 border-b border-gray-200 flex items-end px-4 shrink-0 z-30">
          <div className="flex-1 relative">
            <div className="absolute top-0 left-0 right-0 h-4 flex">
              {[...Array(30)].map((_, i) => (
                <div key={i} className="flex-1 border-l border-gray-300 text-[8px] text-gray-500 pl-0.5">
                  {i % 5 === 0 && i}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main editing area */}
      <div className="flex-1 flex overflow-hidden bg-gray-100 relative">
        {/* Sidebar */}
        {showSidebar && (
          <div className="w-64 bg-white border-r border-gray-200 overflow-y-auto shrink-0 z-20">
            <div className="p-4">
              <h3 className="text-xs font-semibold text-gray-500 mb-2">PROPERTIES</h3>
              <div className="space-y-2 text-xs text-gray-600">
                <p className="flex justify-between">
                  <span>Words :</span>
                  <span className="text-gray-800">{wordCount}</span>
                </p>
                <p className="flex justify-between">
                  <span>Characters :</span>
                  <span className="text-gray-800">{charCount}</span>
                </p>
                <p className="flex justify-between">
                  <span>Pages :</span>
                  <span className="text-gray-800">1</span>
                </p>
                <p className="flex justify-between">
                  <span>Language :</span>
                  <span className="text-gray-800">English</span>
                </p>
                <p className="flex justify-between">
                  <span>Version :</span>
                  <span className="text-gray-800">{document?.version || 1}</span>
                </p>
                <p className="flex justify-between">
                  <span>Author :</span>
                  <span className="text-gray-800">{document?.author || 'Not specified'}</span>
                </p>
                <p className="flex justify-between">
                  <span>Modified by :</span>
                  <span className="text-gray-800">{document?.lastModifiedBy || 'Not specified'}</span>
                </p>
              </div>
            </div>
            {showStats && (
              <div className="p-4 border-t border-gray-200">
                <h3 className="text-xs font-semibold text-gray-500 mb-2">STATISTICS</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Reading time</p>
                    <p className="text-sm text-gray-800">{Math.ceil(wordCount / 200)} min</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Heading levels</p>
                    <div className="space-y-1">
                      <p className="text-xs text-gray-700">H1: {(editorRef.current?.innerHTML.match(/<h1/g) || []).length}</p>
                      <p className="text-xs text-gray-700">H2: {(editorRef.current?.innerHTML.match(/<h2/g) || []).length}</p>
                      <p className="text-xs text-gray-700">H3: {(editorRef.current?.innerHTML.match(/<h3/g) || []).length}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Editor */}
        <div className="flex-1 overflow-auto p-8 flex justify-center">
          <div 
            className="bg-white shadow-xl"
            style={{ 
              width: orientation === 'portrait' ? '21cm' : '29.7cm',
              minHeight: '29.7cm',
              padding: `${pageMargins.top}cm ${pageMargins.right}cm ${pageMargins.bottom}cm ${pageMargins.left}cm`,
              margin: '0 auto'
            }}
          >
            <div
              ref={editorRef}
              contentEditable
              onInput={(e) => {
                onChange(e.currentTarget.innerHTML);
                updateWordCount();
              }}
              className="outline-none h-full prose prose-sm max-w-none text-gray-900"
              style={{ 
                fontFamily,
                fontSize: `${fontSize}pt`,
                lineHeight: '1.6',
                transform: `scale(${zoom / 100})`,
                transformOrigin: 'top left',
                color: textColor,
                backgroundColor: bgColor
              }}
              dangerouslySetInnerHTML={{ __html: content }}
            />
          </div>
        </div>
      </div>

      {/* Status bar */}
      <div className="bg-white border-t border-gray-200 px-4 py-2 flex items-center justify-between text-xs text-gray-600 shrink-0 z-50">
        <div className="flex items-center gap-4">
          <span>Page 1 of 1</span>
          <span>{charCount} characters</span>
          <span>{wordCount} words</span>
          <span>English (US)</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Clock3 className="w-3 h-3" />
            <span>Auto-save</span>
          </div>
          {encryptionSettings.encrypted && (
            <div className="flex items-center gap-1 text-emerald-600">
              <Lock className="w-3 h-3" />
              <span>Encrypted</span>
            </div>
          )}
          {sharingSettings.shared && (
            <div className="flex items-center gap-1 text-blue-600">
              <Share2 className="w-3 h-3" />
              <span>Shared ({sharingSettings.sharedWith.length})</span>
            </div>
          )}
        </div>
      </div>

      {/* Modal Find/Replace */}
      <GlassModal isOpen={showFindReplace} onClose={() => setShowFindReplace(false)} title="Find and Replace">
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Search..."
            value={findText}
            onChange={(e) => setFindText(e.target.value)}
            className="w-full px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <input
            type="text"
            placeholder="Replace with..."
            value={replaceText}
            onChange={(e) => setReplaceText(e.target.value)}
            className="w-full px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <div className="flex gap-2">
            <button
              onClick={handleFindReplace}
              className="flex-1 px-4 py-2.5 bg-linear-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all"
            >
              Replace all
            </button>
            <button
              onClick={() => {
                if (findText) {
                  const selection = window.getSelection();
                  if (selection && selection.rangeCount > 0) {
                    const range = selection.getRangeAt(0);
                    const content = range.toString();
                    if (content.includes(findText)) {
                      range.deleteContents();
                      range.insertNode((window.document as any).createTextNode(replaceText));
                    }
                  }
                }
              }}
              className="flex-1 px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl hover:bg-white/60 transition-all"
            >
              Replace
            </button>
          </div>
        </div>
      </GlassModal>

      {/* Modal Page Setup */}
      <GlassModal isOpen={showPageSetup} onClose={() => setShowPageSetup(false)} title="Page Setup">
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Paper size</label>
            <select 
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value)}
              className="w-full px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="A4">A4 (21cm x 29.7cm)</option>
              <option value="Letter">Letter (21.6cm x 27.9cm)</option>
              <option value="Legal">Legal (21.6cm x 35.6cm)</option>
              <option value="A3">A3 (29.7cm x 42cm)</option>
              <option value="A5">A5 (14.8cm x 21cm)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Orientation</label>
            <div className="flex gap-2">
              <button
                onClick={() => setOrientation('portrait')}
                className={`flex-1 px-4 py-2.5 rounded-xl transition-all ${ 
                  orientation === 'portrait' 
                    ? 'bg-linear-to-r from-green-600 to-emerald-600 text-white' 
                    : 'bg-white/50 backdrop-blur-sm border border-white/30 hover:bg-white/60'
                }`}
              >
                Portrait
              </button>
              <button
                onClick={() => setOrientation('landscape')}
                className={`flex-1 px-4 py-2.5 rounded-xl transition-all ${ 
                  orientation === 'landscape' 
                    ? 'bg-linear-to-r from-green-600 to-emerald-600 text-white' 
                    : 'bg-white/50 backdrop-blur-sm border border-white/30 hover:bg-white/60'
                }`}
              >
                Landscape
              </button>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Margins (cm)</h4>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-gray-600">Top</label>
                <input
                  type="number"
                  value={pageMargins.top}
                  onChange={(e) => setPageMargins({...pageMargins, top: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl"
                  step="0.1"
                  min="0"
                  max="5"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600">Bottom</label>
                <input
                  type="number"
                  value={pageMargins.bottom}
                  onChange={(e) => setPageMargins({...pageMargins, bottom: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl"
                  step="0.1"
                  min="0"
                  max="5"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600">Left</label>
                <input
                  type="number"
                  value={pageMargins.left}
                  onChange={(e) => setPageMargins({...pageMargins, left: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl"
                  step="0.1"
                  min="0"
                  max="5"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600">Right</label>
                <input
                  type="number"
                  value={pageMargins.right}
                  onChange={(e) => setPageMargins({...pageMargins, right: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl"
                  step="0.1"
                  min="0"
                  max="5"
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button
              onClick={() => setShowPageSetup(false)}
              className="px-6 py-2.5 bg-linear-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all"
            >
              Apply
            </button>
          </div>
        </div>
      </GlassModal>

      {/* Modal Table */}
      <GlassModal isOpen={showTableCreator} onClose={() => setShowTableCreator(false)} title="Insert Table">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Number of rows</label>
            <input
              type="number"
              value={tableRows}
              onChange={(e) => setTableRows(Math.max(1, parseInt(e.target.value) || 1))}
              min="1"
              max="20"
              className="w-full px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Number of columns</label>
            <input
              type="number"
              value={tableCols}
              onChange={(e) => setTableCols(Math.max(1, parseInt(e.target.value) || 1))}
              min="1"
              max="20"
              className="w-full px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-5 gap-1 p-2 bg-white/30 rounded-xl">
            {Array(tableRows).fill(0).map((_, i) => (
              <div key={i} className="col-span-5 grid grid-cols-5 gap-1">
                {Array(tableCols).fill(0).map((_, j) => (
                  <div key={j} className="aspect-square bg-white/50 border border-white/30 rounded"></div>
                ))}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              onClick={insertTable}
              className="flex-1 px-4 py-2.5 bg-linear-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700"
            >
              Insert
            </button>
            <button
              onClick={() => setShowTableCreator(false)}
              className="flex-1 px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl hover:bg-white/60"
            >
              Cancel
            </button>
          </div>
        </div>
      </GlassModal>

      {/* Modal Comments */}
      <GlassModal isOpen={showComments} onClose={() => setShowComments(false)} title="Comments" className="max-w-2xl">
        <div className="space-y-4">
          <div className="max-h-96 overflow-y-auto space-y-3">
            {comments.map(comment => (
              <div key={comment.id} className="p-3 bg-white/30 backdrop-blur-sm rounded-xl border border-white/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-800">{comment.userName}</span>
                  <span className="text-xs text-gray-500">{new Date(comment.date).toLocaleString()}</span>
                </div>
                <p className="text-sm text-gray-700">{comment.content}</p>
                {!comment.resolved && (
                  <button className="mt-2 text-xs text-green-600 hover:text-green-700">
                    Mark as resolved
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
              onKeyPress={(e) => e.key === 'Enter' && addComment()}
            />
            <button
              onClick={addComment}
              className="px-4 py-2.5 bg-linear-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700"
            >
              Add
            </button>
          </div>
        </div>
      </GlassModal>

      {/* Modal Share */}
      <GlassModal isOpen={showSharing} onClose={() => setShowSharing(false)} title="Share Document">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Recipient email</label>
            <input
              type="email"
              placeholder="example@email.com"
              className="w-full px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  updateSharing((e.target as HTMLInputElement).value, 'view');
                  (e.target as HTMLInputElement).value = '';
                }
              }}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Permissions</label>
            <select className="w-full px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl">
              <option value="view">Read only</option>
              <option value="comment">Comment</option>
              <option value="edit">Edit</option>
            </select>
          </div>
          <div className="border-t border-white/20 pt-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Shared with :</h4>
            {sharingSettings.sharedWith.length > 0 ? (
              <div className="space-y-2">
                {sharingSettings.sharedWith.map(email => (
                  <div key={email} className="flex items-center justify-between p-2 bg-white/30 rounded-xl">
                    <span className="text-sm text-gray-700">{email}</span>
                    <span className="text-xs px-2 py-1 bg-white/20 rounded-full">
                      {sharingSettings.permissions}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 italic">Not shared</p>
            )}
          </div>
          {sharingSettings.shared && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Share link</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value="https://docs.agriculture.gov/share/abc123"
                  readOnly
                  className="flex-1 px-4 py-2.5 bg-white/30 backdrop-blur-sm border border-white/30 rounded-xl text-sm"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText('https://docs.agriculture.gov/share/abc123');
                    addToast('Link copied!', 'success');
                  }}
                  className="px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl hover:bg-white/60"
                >
                  Copy
                </button>
              </div>
            </div>
          )}
        </div>
      </GlassModal>

      {/* Modal Encryption */}
      <GlassModal isOpen={showEncryption} onClose={() => setShowEncryption(false)} title="Document Security">
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-white/30 rounded-xl">
            {encryptionSettings.encrypted ? (
              <Lock className="w-6 h-6 text-green-600" />
            ) : (
              <Unlock className="w-6 h-6 text-gray-400" />
            )}
            <div>
              <p className="font-medium text-gray-800">
                {encryptionSettings.encrypted ? 'Document encrypted' : 'Document not encrypted'}
              </p>
              <p className="text-xs text-gray-600">
                {encryptionSettings.encrypted 
                  ? 'Document is password protected' 
                  : 'Enable encryption to protect the document'}
              </p>
            </div>
          </div>
          
          {!encryptionSettings.encrypted && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  value={encryptionPassword}
                  onChange={(e) => setEncryptionPassword(e.target.value)}
                  placeholder="Enter a password"
                  className="w-full px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm password</label>
                <input
                  type="password"
                  placeholder="Confirm password"
                  className="w-full px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl"
                />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="encrypt-fields" className="rounded text-green-600" />
                <label htmlFor="encrypt-fields" className="text-sm text-gray-700">
                  Encrypt only sensitive fields
                </label>
              </div>
            </>
          )}
          
          <div className="flex gap-2">
            <button
              onClick={toggleEncryption}
              className={`flex-1 px-4 py-2.5 rounded-xl transition-all ${
                encryptionSettings.encrypted
                  ? 'bg-linear-to-r from-amber-600 to-orange-600 text-white hover:from-amber-700 hover:to-orange-700'
                  : 'bg-linear-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700'
              }`}
            >
              {encryptionSettings.encrypted ? 'Disable encryption' : 'Enable encryption'}
            </button>
            {encryptionSettings.encrypted && (
              <button
                onClick={() => {
                  setShowEncryption(false);
                  addToast('Password changed', 'success');
                }}
                className="flex-1 px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl hover:bg-white/60"
              >
                Change password
              </button>
            )}
          </div>
        </div>
      </GlassModal>

      {/* Modal Save to Folder */}
      <GlassModal isOpen={showSaveToFolderModal} onClose={() => setShowSaveToFolderModal(false)} title="Save to Folder">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select folder</label>
            <select
              value={selectedFolderForSave}
              onChange={(e) => setSelectedFolderForSave(e.target.value)}
              className="w-full px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="">Choose a folder...</option>
              <option value="Administrative">Administrative</option>
              <option value="Reports">Reports</option>
              <option value="Planning">Planning</option>
              <option value="Drafts">Drafts</option>
              <option value="Imported">Imported</option>
            </select>
          </div>
          <div className="flex gap-2 pt-4">
            <button
              onClick={handleSaveToFolder}
              className="flex-1 px-4 py-2.5 bg-linear-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all"
            >
              Save
            </button>
            <button
              onClick={() => setShowSaveToFolderModal(false)}
              className="flex-1 px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl hover:bg-white/60 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </GlassModal>
    </div>
  );
};

// Props interface for the component
export interface ResourcesDocumentsProps {
  onEditorOpen?: () => void;
  onEditorClose?: () => void;
  onClose?: () => void;
}

// Main component
const ResourcesDocuments: React.FC<ResourcesDocumentsProps> = ({ onEditorOpen, onEditorClose, onClose }) => {
  const [documents, setDocuments] = useState<ResourceDocument[]>(() => {
    const saved = localStorage.getItem('documents');
    if (saved) {
      return JSON.parse(saved);
    } else {
      // Create test documents
      const testDocs = [...defaultDocuments];
      
      // Add test.doc
      testDocs.push({
        id: 'test-1',
        name: 'test.doc',
        type: 'doc',
        category: 'Drafts',
        size: 0,
        uploadDate: new Date().toISOString().split('T')[0],
        modifiedDate: new Date().toISOString().split('T')[0],
        tags: ['test'],
        description: `Document created on ${new Date().toLocaleDateString()}`,
        version: 1,
        author: 'Current User',
        lastModifiedBy: 'Current User',
        fullContent: `<h1 style="text-align: center;">Test Document</h1>
<p>This is a test document created on ${new Date().toLocaleDateString()}</p>`,
        comments: [],
        sharing: {
          shared: false,
          sharedWith: [],
          permissions: 'view'
        },
        encryption: {
          encrypted: false
        },
        folder: 'Drafts'
      });

      // Add test .doc
      testDocs.push({
        id: 'test-2',
        name: 'test .doc',
        type: 'doc',
        category: 'Drafts',
        size: 0,
        uploadDate: new Date().toISOString().split('T')[0],
        modifiedDate: new Date().toISOString().split('T')[0],
        tags: ['test'],
        description: `Document created on ${new Date().toLocaleDateString()}`,
        version: 1,
        author: 'Current User',
        lastModifiedBy: 'Current User',
        fullContent: `<h1 style="text-align: center;">Test Document with Space</h1>
<p>This is another test document created on ${new Date().toLocaleDateString()}</p>`,
        comments: [],
        sharing: {
          shared: false,
          sharedWith: [],
          permissions: 'view'
        },
        encryption: {
          encrypted: false
        },
        folder: 'Drafts'
      });

      return testDocs;
    }
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedDoc, setSelectedDoc] = useState<ResourceDocument | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [editorContent, setEditorContent] = useState('');
  
  // Hide sidebar when editor is open
  useEffect(() => {
    if (showEditor) {
      onEditorOpen?.();
    } else {
      onEditorClose?.();
    }
  }, [showEditor, onEditorOpen, onEditorClose]);
  
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [selectedFolder, setSelectedFolder] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{[key: string]: number}>({});
  const [showNewDocModal, setShowNewDocModal] = useState(false);
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocCategory, setNewDocCategory] = useState('Drafts');
  const [newDocTags, setNewDocTags] = useState('');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month' | 'year'>('all');
  const [typeFilter, setTypeFilter] = useState<string[]>([]);
  const [tagFilter, setTagFilter] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [docToMove, setDocToMove] = useState<ResourceDocument | null>(null);
  const [targetFolder, setTargetFolder] = useState('');

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('documents', JSON.stringify(documents));
  }, [documents]);

  const addToast = (message: string, type: Toast['type'] = 'info', duration = 3000) => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type, duration }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const filteredDocs = documents.filter(doc => {
    const matchesSearch = 
      doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (doc.description && doc.description.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = filterCategory === 'All' || doc.category === filterCategory;
    
    const matchesFolder = selectedFolder === 'all' || 
      (selectedFolder === 'starred' && doc.starred) ||
      (selectedFolder === 'recent' && new Date(doc.modifiedDate) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) ||
      doc.category.toLowerCase() === selectedFolder ||
      doc.folder === selectedFolder;

    // Advanced filters
    const matchesDate = dateFilter === 'all' || (
      dateFilter === 'today' && new Date(doc.modifiedDate).toDateString() === new Date().toDateString()
    ) || (
      dateFilter === 'week' && new Date(doc.modifiedDate) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    ) || (
      dateFilter === 'month' && new Date(doc.modifiedDate) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    );

    const matchesType = typeFilter.length === 0 || typeFilter.includes(doc.type);
    
    const matchesTags = tagFilter.length === 0 || tagFilter.every(tag => doc.tags.includes(tag));

    return matchesSearch && matchesCategory && matchesFolder && matchesDate && matchesType && matchesTags;
  });

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const handleEditDocument = (doc: ResourceDocument) => {
    setSelectedDoc(doc);
    setEditorContent(doc.fullContent || '');
    setShowEditor(true);
  };

  const handleSaveDocument = () => {
    if (selectedDoc) {
      const updatedDocs = documents.map(d => 
        d.id === selectedDoc.id 
          ? { 
              ...d, 
              fullContent: editorContent, 
              modifiedDate: new Date().toISOString().split('T')[0],
              version: d.version + 1,
              lastModifiedBy: 'Current User'
            }
          : d
      );
      setDocuments(updatedDocs);
      addToast('Document saved successfully', 'success');
    }
  };

  const handleDeleteDocument = (id: string) => {
    if (window.confirm('Are you sure you want to delete this document ?')) {
      setDocuments(prev => prev.filter(d => d.id !== id));
      addToast('Document deleted', 'success');
      if (selectedDoc?.id === id) {
        setSelectedDoc(null);
        setShowEditor(false);
      }
    }
  };

  const handleNewDocument = () => {
    if (!newDocTitle.trim()) {
      addToast('Please enter a title', 'warning');
      return;
    }

    const newDoc: ResourceDocument = {
      id: Date.now().toString(),
      name: newDocTitle.endsWith('.doc') ? newDocTitle : newDocTitle + '.doc',
      type: 'doc',
      category: newDocCategory,
      size: 0,
      uploadDate: new Date().toISOString().split('T')[0],
      modifiedDate: new Date().toISOString().split('T')[0],
      tags: newDocTags.split(',').map(t => t.trim()).filter(t => t),
      description: `Document created on ${new Date().toLocaleDateString()}`,
      version: 1,
      author: 'Current User',
      lastModifiedBy: 'Current User',
      fullContent: `<h1 style="text-align: center;">${newDocTitle}</h1>
<h2 style="text-align: center;">Agricultural Document</h2>
<hr>
<p><strong>Creation date :</strong> ${new Date().toLocaleDateString()}</p>
<p><strong>Author :</strong> Current User</p>
<p><strong>Category :</strong> ${newDocCategory}</p>
<hr>
<h3>Content</h3>
<p>Start writing your document here...</p>
<p><br></p>
<h3>Additional information</h3>
<ul>
  <li>Tags : ${newDocTags || 'None'}</li>
  <li>Version : 1</li>
</ul>`,
      comments: [],
      sharing: {
        shared: false,
        sharedWith: [],
        permissions: 'view'
      },
      encryption: {
        encrypted: false
      },
      folder: newDocCategory
    };
    
    setDocuments([newDoc, ...documents]);
    setShowNewDocModal(false);
    setNewDocTitle('');
    setNewDocCategory('Drafts');
    setNewDocTags('');
    handleEditDocument(newDoc);
    addToast('New document created', 'success');
  };

  const handleToggleStar = (id: string) => {
    setDocuments(prev => prev.map(d => 
      d.id === id ? { ...d, starred: !d.starred } : d
    ));
    addToast('Favorite updated', 'success');
  };

  const handleDuplicate = (doc: ResourceDocument) => {
    const newDoc: ResourceDocument = {
      ...doc,
      id: Date.now().toString(),
      name: `Copy of ${doc.name}`,
      uploadDate: new Date().toISOString().split('T')[0],
      modifiedDate: new Date().toISOString().split('T')[0],
      starred: false,
      version: 1,
      comments: [],
      sharing: {
        shared: false,
        sharedWith: [],
        permissions: 'view'
      }
    };
    setDocuments([newDoc, ...documents]);
    addToast('Document duplicated', 'success');
  };

  const handleArchive = (id: string) => {
    setDocuments(prev => prev.map(d => 
      d.id === id ? { ...d, archived: !d.archived } : d
    ));
    addToast(documents.find(d => d.id === id)?.archived ? 'Document unarchived' : 'Document archived', 'success');
  };

  const handleUpload = (files: FileList | null) => {
    if (!files) return;
    
    setIsLoading(true);
    setShowUploadModal(true);
    
    Array.from(files).forEach((file, index) => {
      const id = Date.now() + index;
      setUploadProgress(prev => ({ ...prev, [id]: 0 }));

      const interval = setInterval(() => {
        setUploadProgress(prev => {
          const current = prev[id] || 0;
          if (current >= 100) {
            clearInterval(interval);
            
            const reader = new FileReader();
            reader.onload = (e) => {
              const newDoc: ResourceDocument = {
                id: id.toString(),
                name: file.name,
                type: file.name.split('.').pop()?.toLowerCase() as ResourceDocument['type'] || 'other',
                category: 'Imported',
                size: file.size,
                uploadDate: new Date().toISOString().split('T')[0],
                modifiedDate: new Date().toISOString().split('T')[0],
                tags: ['imported'],
                description: `Imported document : ${file.name}`,
                version: 1,
                author: 'Current User',
                fullContent: file.type.startsWith('text/') ? e.target?.result as string : undefined,
                comments: [],
                sharing: {
                  shared: false,
                  sharedWith: [],
                  permissions: 'view'
                },
                encryption: {
                  encrypted: false
                },
                folder: 'Imported'
              };
              setDocuments(prev => [newDoc, ...prev]);
              addToast(`File imported : ${file.name}`, 'success');
            };
            
            if (file.type.startsWith('text/')) {
              reader.readAsText(file);
            } else {
              const newDoc: ResourceDocument = {
                id: id.toString(),
                name: file.name,
                type: file.name.split('.').pop()?.toLowerCase() as ResourceDocument['type'] || 'other',
                category: 'Imported',
                size: file.size,
                uploadDate: new Date().toISOString().split('T')[0],
                modifiedDate: new Date().toISOString().split('T')[0],
                tags: ['imported'],
                description: `Imported document : ${file.name}`,
                version: 1,
                author: 'Current User',
                comments: [],
                sharing: {
                  shared: false,
                  sharedWith: [],
                  permissions: 'view'
                },
                encryption: {
                  encrypted: false
                },
                folder: 'Imported'
              };
              setDocuments(prev => [newDoc, ...prev]);
              addToast(`File imported : ${file.name}`, 'success');
            }
            
            return { ...prev, [id]: 100 };
          }
          return { ...prev, [id]: current + 10 };
        });
      }, 200);
    });
    
    setTimeout(() => {
      setIsLoading(false);
      setShowUploadModal(false);
      setUploadProgress({});
    }, 2000);
  };

  const handleBack = () => {
    setSelectedFolder('all');
    setSearchTerm('');
    setFilterCategory('All');
    setDateFilter('all');
    setTypeFilter([]);
    setTagFilter([]);
    addToast('Returned to all documents', 'info');
  };

  const openMoveModal = (doc: ResourceDocument) => {
    setDocToMove(doc);
    setTargetFolder(doc.folder || doc.category);
    setShowMoveModal(true);
  };

  const handleMoveDocument = () => {
    if (docToMove && targetFolder) {
      setDocuments(prev => prev.map(d => 
        d.id === docToMove.id ? { ...d, folder: targetFolder, category: targetFolder } : d
      ));
      addToast(`Document moved to ${targetFolder}`, 'success');
      setShowMoveModal(false);
      setDocToMove(null);
    }
  };

  // Folder statistics
  const folders = [
    { id: 'all', name: 'All documents', icon: Folder, count: documents.length, color: 'text-blue-500' },
    { id: 'starred', name: 'Favorites', icon: Star, count: documents.filter(d => d.starred).length, color: 'text-yellow-500' },
    { id: 'recent', name: 'Recents (7d)', icon: Clock, count: documents.filter(d => new Date(d.modifiedDate) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length, color: 'text-green-500' },
    { id: 'Administrative', name: 'Administrative', icon: FileText, count: documents.filter(d => d.category === 'Administrative' || d.folder === 'Administrative').length, color: 'text-purple-500' },
    { id: 'Reports', name: 'Reports', icon: FileText, count: documents.filter(d => d.category === 'Reports' || d.folder === 'Reports').length, color: 'text-orange-500' },
    { id: 'Planning', name: 'Planning', icon: Calendar, count: documents.filter(d => d.category === 'Planning' || d.folder === 'Planning').length, color: 'text-indigo-500' },
    { id: 'Drafts', name: 'Drafts', icon: FileEdit, count: documents.filter(d => d.category === 'Drafts' || d.folder === 'Drafts').length, color: 'text-gray-500' },
    { id: 'Imported', name: 'Imported', icon: Upload, count: documents.filter(d => d.category === 'Imported' || d.folder === 'Imported').length, color: 'text-cyan-500' },
    { id: 'archive', name: 'Archive', icon: Archive, count: documents.filter(d => d.archived).length, color: 'text-gray-500' }
  ];

  // File types for icons
  const getFileIcon = (type: string) => {
    switch(type) {
      case 'pdf': return <FileText className="w-5 h-5 text-red-500" />;
      case 'doc': return <FileText className="w-5 h-5 text-blue-500" />;
      case 'xlsx': return <FileSpreadsheet className="w-5 h-5 text-green-500" />;
      case 'img': return <FileImage className="w-5 h-5 text-purple-500" />;
      default: return <File className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      {/* Header with glassmorphism */}
      <div className="sticky top-0 z-10 bg-white/70 backdrop-blur-xl border-b border-white/20">
        <div className="px-6 py-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={handleBack}
                className="p-2 hover:bg-white/60 rounded-xl transition-all text-gray-700"
                title="Return to all documents"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-2xl font-bold bg-linear-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                Agricultural Documents
              </h1>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl hover:bg-white/60 transition-all text-gray-700"
              >
                <Upload className="w-4 h-4" />
                Import
              </button>
              <button 
                onClick={() => setShowNewDocModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-linear-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg shadow-green-500/30"
              >
                <Plus className="w-4 h-4" />
                New document
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-6 p-6">
        {/* Folder Sidebar with glassmorphism - Hidden when editor is open */}
        {!showEditor && (
          <div className="w-64 shrink-0">
            <div className="bg-white/70 backdrop-blur-xl rounded-2xl border border-white/30 shadow-xl p-4">
              <h3 className="font-semibold text-gray-800 mb-4">Folders</h3>
            <div className="space-y-1">
              {folders.map(folder => {
                const Icon = folder.icon;
                return (
                  <button
                    key={folder.id}
                    onClick={() => setSelectedFolder(folder.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                      selectedFolder === folder.id 
                        ? 'bg-linear-to-r from-green-600 to-emerald-600 text-white shadow-lg shadow-green-500/30'
                        : 'text-gray-600 hover:bg-white/60'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${selectedFolder === folder.id ? 'text-white' : folder.color}`} />
                    <span className="flex-1 text-left text-sm">{folder.name}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      selectedFolder === folder.id  
                        ? 'bg-white/30 text-white' 
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {folder.count}
                    </span>
                  </button>
                );
              })}
            </div>
            {/* Create Folder Button */}
            <button
              onClick={() => setShowCreateFolderModal(true)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-blue-600 hover:bg-blue-50 mt-2 border border-dashed border-blue-300"
            >
              <Plus className="w-5 h-5" />
              <span className="flex-1 text-left text-sm font-medium">Create Folder</span>
            </button>
          </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1">
          {/* Search and Filter Bar with glassmorphism */}
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl border border-white/30 shadow-xl p-4 mb-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search a document..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="All">All categories</option>
                <option value="Administrative">Administrative</option>
                <option value="Reports">Reports</option>
                <option value="Planning">Planning</option>
                <option value="Drafts">Drafts</option>
                <option value="Imported">Imported</option>
              </select>
              <button
                onClick={() => setShowFilterModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl hover:bg-white/60 transition-all"
              >
                <Filter className="w-4 h-4" />
                Filters
                {(dateFilter !== 'all' || typeFilter.length > 0 || tagFilter.length > 0) && (
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                )}
              </button>
              <div className="flex gap-1 bg-white/30 backdrop-blur-sm rounded-xl p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-all ${ 
                    viewMode === 'grid'  
                      ? 'bg-linear-to-r from-green-600 to-emerald-600 text-white'  
                      : 'hover:bg-white/60 text-gray-600'
                  }`}
                >
                  <Grid className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-all ${ 
                    viewMode === 'list'  
                      ? 'bg-linear-to-r from-green-600 to-emerald-600 text-white'  
                      : 'hover:bg-white/60 text-gray-600'
                  }`}
                >
                  <ListIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Documents Grid/List */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white/50 backdrop-blur-sm rounded-2xl border border-white/30 p-4 animate-pulse">
                  <div className="h-12 w-12 bg-gray-200/50 rounded-xl mb-3" />
                  <div className="h-4 bg-gray-200/50 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-gray-200/50 rounded w-1/2 mb-3" />
                  <div className="flex justify-between">
                    <div className="h-3 bg-gray-200/50 rounded w-12" />
                    <div className="h-3 bg-gray-200/50 rounded w-12" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredDocs.length === 0 ? (
            <div className="bg-white/70 backdrop-blur-xl rounded-2xl border border-white/30 shadow-xl p-12 text-center">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-800 mb-2">No documents found</h3>
              <p className="text-gray-600 mb-4">Try modifying your search or create a new document</p>
              <button 
                onClick={() => setShowNewDocModal(true)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-linear-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg shadow-green-500/30"
              >
                <Plus className="w-4 h-4" />
                Create a document
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredDocs.map(doc => (
                <div
                  key={doc.id}
                  className="group bg-white/70 backdrop-blur-xl rounded-2xl border border-white/30 shadow-xl hover:shadow-2xl transition-all overflow-hidden cursor-pointer"
                  onClick={() => handleEditDocument(doc)}
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="text-4xl">
                        {getFileIcon(doc.type)}
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleStar(doc.id);
                          }}
                          className={`p-1.5 rounded-lg hover:bg-white/60 transition-all ${
                            doc.starred ? 'text-yellow-500' : 'text-gray-400'
                          }`}
                        >
                          <Star className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDuplicate(doc);
                          }}
                          className="p-1.5 rounded-lg text-gray-400 hover:bg-white/60"
                          title="Duplicate"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openMoveModal(doc);
                          }}
                          className="p-1.5 rounded-lg text-gray-400 hover:bg-white/60"
                          title="Move to folder"
                        >
                          <FolderInput className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleArchive(doc.id);
                          }}
                          className="p-1.5 rounded-lg text-gray-400 hover:bg-white/60"
                          title={doc.archived ? "Unarchive" : "Archive"}
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteDocument(doc.id);
                          }}
                          className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <h3 className="font-medium text-gray-800 text-sm mb-1 line-clamp-2 hover:text-green-600 transition-colors">
                      {doc.name}
                    </h3>
                    <p className="text-xs text-gray-600 mb-2">{doc.description}</p>
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2 py-1 bg-white/30 backdrop-blur-sm rounded-full text-gray-700">
                        {doc.category}
                      </span>
                      <div className="flex items-center gap-2 text-gray-500">
                        <span>{formatSize(doc.size)}</span>
                        <span className="px-1.5 py-0.5 bg-white/30 rounded-full">v{doc.version}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white/70 backdrop-blur-xl rounded-2xl border border-white/30 shadow-xl overflow-hidden">
              <table className="w-full">
                <thead className="bg-white/50 border-b border-white/30">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Name</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Category</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Size</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Modified</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">Version</th>
                    <th className="text-right px-4 py-3 text-sm font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocs.map(doc => (
                    <tr key={doc.id} className="border-b border-white/20 hover:bg-white/40 transition-colors cursor-pointer" onClick={() => handleEditDocument(doc)}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {getFileIcon(doc.type)}
                          <div>
                            <p className="font-medium text-gray-800 text-sm">{doc.name}</p>
                            <p className="text-xs text-gray-600">{doc.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 bg-white/30 backdrop-blur-sm rounded-full text-xs text-gray-700">
                          {doc.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{formatSize(doc.size)}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{doc.modifiedDate}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">v{doc.version}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => handleToggleStar(doc.id)}
                            className={`p-1.5 rounded-lg hover:bg-white/60 transition-all ${doc.starred ? 'text-yellow-500' : 'text-gray-400'}`}
                          >
                            <Star className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDuplicate(doc)}
                            className="p-1.5 rounded-lg text-gray-400 hover:bg-white/60"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openMoveModal(doc);
                            }}
                            className="p-1.5 rounded-lg text-gray-400 hover:bg-white/60"
                            title="Move to folder"
                          >
                            <FolderInput className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleArchive(doc.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:bg-white/60"
                          >
                            <Archive className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteDocument(doc.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => handleUpload(e.target.files)}
        className="hidden"
        multiple
      />

      {/* Upload Modal with glassmorphism */}
      <GlassModal isOpen={showUploadModal} onClose={() => setShowUploadModal(false)} title="Upload in progress">
        <div className="space-y-3">
          {Object.entries(uploadProgress).map(([id, progress]) => (
            <div key={id}>
              <div className="flex justify-between text-sm text-gray-700 mb-1">
                <span>File {id.slice(-4)}</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-white/30 rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full bg-linear-to-r from-green-500 to-emerald-500 transition-all duration-200 rounded-full"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </GlassModal>

      {/* New Document Modal */}
      <GlassModal isOpen={showNewDocModal} onClose={() => setShowNewDocModal(false)} title="Create a new document">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Document title</label>
            <input
              type="text"
              value={newDocTitle}
              onChange={(e) => setNewDocTitle(e.target.value)}
              placeholder="Ex: Annual_Report_2024"
              className="w-full px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={newDocCategory}
              onChange={(e) => setNewDocCategory(e.target.value)}
              className="w-full px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="Administrative">Administrative</option>
              <option value="Reports">Reports</option>
              <option value="Planning">Planning</option>
              <option value="Drafts">Drafts</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma separated)</label>
            <input
              type="text"
              value={newDocTags}
              onChange={(e) => setNewDocTags(e.target.value)}
              placeholder="Ex: important, urgent, draft"
              className="w-full px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div className="flex gap-2 pt-4">
            <button
              onClick={handleNewDocument}
              className="flex-1 px-4 py-2.5 bg-linear-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all"
            >
              Create
            </button>
            <button
              onClick={() => setShowNewDocModal(false)}
              className="flex-1 px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl hover:bg-white/60 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </GlassModal>

      {/* Advanced Filters Modal */}
      <GlassModal isOpen={showFilterModal} onClose={() => setShowFilterModal(false)} title="Advanced Filters">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Period</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 'all', label: 'All' },
                { value: 'today', label: 'Today' },
                { value: 'week', label: 'This week' },
                { value: 'month', label: 'This month' },
                { value: 'year', label: 'This year' }
              ].map(option => (
                <button
                  key={option.value}
                  onClick={() => setDateFilter(option.value as any)}
                  className={`px-3 py-2 rounded-xl text-sm transition-all ${ 
                    dateFilter === option.value 
                      ? 'bg-linear-to-r from-green-600 to-emerald-600 text-white'
                      : 'bg-white/30 hover:bg-white/50 text-gray-700'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">File type</label>
            <div className="grid grid-cols-2 gap-2">
              {['pdf', 'doc', 'xlsx', 'img', 'other'].map(type => (
                <button
                  key={type}
                  onClick={() => setTypeFilter(prev => 
                    prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
                  )}
                  className={`px-3 py-2 rounded-xl text-sm transition-all flex items-center justify-center gap-2 ${  
                    typeFilter.includes(type) 
                      ? 'bg-linear-to-r from-green-600 to-emerald-600 text-white'
                      : 'bg-white/30 hover:bg-white/50 text-gray-700'
                  }`}
                >
                  {getFileIcon(type)}
                  {type.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-4">
            <button
              onClick={() => {
                setDateFilter('all');
                setTypeFilter([]);
                setTagFilter([]);
                setShowFilterModal(false);
              }}
              className="flex-1 px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl hover:bg-white/60 transition-all"
            >
              Reset
            </button>
            <button
              onClick={() => setShowFilterModal(false)}
              className="flex-1 px-4 py-2.5 bg-linear-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all"
            >
              Apply
            </button>
          </div>
        </div>
      </GlassModal>

      {/* Move to Folder Modal */}
      <GlassModal isOpen={showMoveModal} onClose={() => setShowMoveModal(false)} title="Move to Folder">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select destination folder</label>
            <select
              value={targetFolder}
              onChange={(e) => setTargetFolder(e.target.value)}
              className="w-full px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {folders.filter(f => !['all', 'starred', 'recent', 'archive'].includes(f.id)).map(f => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 pt-4">
            <button
              onClick={handleMoveDocument}
              className="flex-1 px-4 py-2.5 bg-linear-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all"
            >
              Move
            </button>
            <button
              onClick={() => setShowMoveModal(false)}
              className="flex-1 px-4 py-2.5 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl hover:bg-white/60 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </GlassModal>

      {/* Professional Editor Modal */}
      {showEditor && selectedDoc && (
        <ProfessionalEditor
          content={editorContent}
          onChange={setEditorContent}
          documentName={selectedDoc.name}
          onSave={handleSaveDocument}
          onClose={() => {
            if (editorContent !== selectedDoc.fullContent) {
              if (window.confirm('Do you want to save changes before closing ?')) {
                handleSaveDocument();
              }
            }
            setShowEditor(false);
            setSelectedDoc(null);
          }}
          document={selectedDoc}
        />
      )}

      {/* Toast Notifications */}
      <div className="fixed bottom-4 right-4 space-y-2 z-50">
        {toasts.map(toast => (
          <ToastComponent key={toast.id} toast={toast} onClose={removeToast} />
        ))}
      </div>
    </div>
  );
};

// Additional CSS styles
const styles = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes scaleIn {
    from {
      transform: scale(0.9);
      opacity: 0;
    }
    to {
      transform: scale(1);
      opacity: 1;
    }
  }

  .animate-slideIn {
    animation: slideIn 0.3s ease-out;
  }

  .animate-scaleIn {
    animation: scaleIn 0.2s ease-out;
  }

  /* Custom scrollbar */
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  ::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 10px;
  }

  ::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.2);
    border-radius: 10px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: rgba(0, 0, 0, 0.3);
  }

  /* Editor styles */
  [contenteditable=true] {
    outline: none;
  }

  [contenteditable=true]:focus {
    outline: none;
  }

  /* Prose mirror for editor */
  .prose {
    max-width: none;
  }

  .prose h1 {
    font-size: 2em;
    margin-top: 0.5em;
    margin-bottom: 0.5em;
  }

  .prose h2 {
    font-size: 1.5em;
    margin-top: 0.5em;
    margin-bottom: 0.5em;
  }

  .prose h3 {
    font-size: 1.17em;
    margin-top: 0.5em;
    margin-bottom: 0.5em;
  }

  .prose p {
    margin-top: 0.5em;
    margin-bottom: 0.5em;
  }

  .prose ul, .prose ol {
    margin-top: 0.5em;
    margin-bottom: 0.5em;
    padding-left: 1.5em;
  }

  .prose table {
    margin-top: 1em;
    margin-bottom: 1em;
  }

  .prose td, .prose th {
    padding: 0.5em;
    border: 1px solid #ddd;
  }

  /* Custom scrollbar for editor */
  .custom-scrollbar {
    scrollbar-width: thin;
    scrollbar-color: rgba(0, 0, 0, 0.2) rgba(255, 255, 255, 0.1);
  }

  .custom-scrollbar::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }

  .custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 10px;
  }

  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.2);
    border-radius: 10px;
  }

  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(0, 0, 0, 0.3);
  }
`;

// Add styles to document
if (typeof document !== 'undefined') {
  const styleElement = (window.document as any).createElement('style');
  styleElement.innerHTML = styles;
  (window.document as any).head.appendChild(styleElement);
}

export default ResourcesDocuments;