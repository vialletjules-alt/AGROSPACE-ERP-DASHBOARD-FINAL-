import React, { useState, useMemo, useRef } from 'react';
import { 
  Users, Phone, Mail, MapPin, Search, Filter, 
  Plus, Upload, Edit3, X, Building, UserPlus, 
  Trash2, Save, Briefcase, Award, Shield, CheckCircle
} from 'lucide-react';

// ==========================================
// 1. SYSTÈME DE TYPAGE (NETTOYÉ & OPTIMISÉ)
// ==========================================

type ContactType = 'CLIENT' | 'FOURNISSEUR' | 'EXPERT' | 'GOUVERNEMENT' | 'EMPLOYÉ';

interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  company: string;
  role: string;
  type: ContactType;
  email: string;
  phone: string;
  location: string;
  address: string; // Added per requirement
  createdAt: string; // For calculating "New" count
}

interface ContactFormData {
  id?: string;
  firstName: string;
  lastName: string;
  company: string;
  role: string;
  type: ContactType;
  email: string;
  phone: string;
  location: string;
  address: string;
}

// ==========================================
// 2. DESIGN SYSTEM (GLASSMORPHISM & GLOW)
// ==========================================

const colors = {
  primary: '#00A87E',
  primaryGlow: 'rgba(0, 168, 126, 0.4)',
  secondary: '#059669',
  bg: '#f0f4f8', // Lighter to contrast with glass
  text: '#0f172a',
  textLight: '#475569',
  glassBg: 'rgba(255, 255, 255, 0.65)',
  glassBorder: 'rgba(255, 255, 255, 0.5)',
  glassBlur: 'blur(12px)',
  
  // Categorical Colors
  client: '#3b82f6',
  supplier: '#059669',
  expert: '#8b5cf6',
  government: '#f59e0b',
  employee: '#64748b'
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    fontFamily: '"Inter", sans-serif',
    color: colors.text,
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    background: '#ffffff',
    padding: '0 24px 40px 24px',
    boxSizing: 'border-box',
    overflow: 'hidden',
  },
  // GLASSMORPHISM HEADER
  headerSection: {
    background: 'rgba(255, 255, 255, 0.8)',
    backdropFilter: colors.glassBlur,
    borderRadius: '0 0 24px 24px',
    padding: '20px 32px',
    margin: '0 -24px 20px -24px',
    borderBottom: `1px solid ${colors.glassBorder}`,
    boxShadow: '0 4px 30px rgba(0, 0, 0, 0.05)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 20,
  },
  // LAYOUT
  mainLayout: {
    display: 'flex',
    gap: '24px',
    flex: 1,
    overflow: 'hidden',
  },
  sidebar: {
    width: '260px',
    minWidth: '260px',
    background: colors.glassBg,
    backdropFilter: colors.glassBlur,
    borderRadius: '20px',
    padding: '20px',
    border: `1px solid ${colors.glassBorder}`,
    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.05)',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    height: '100%',
  },
  contentArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    overflowY: 'auto',
    paddingRight: '4px',
  },
  // GLASS CARDS
  card: {
    background: colors.glassBg,
    backdropFilter: colors.glassBlur,
    borderRadius: '16px',
    padding: '20px',
    border: `1px solid ${colors.glassBorder}`,
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.05)',
    transition: 'all 0.3s ease',
    position: 'relative',
    overflow: 'hidden',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
  },
  // UI ELEMENTS
  h1: { fontSize: '1.8rem', fontWeight: 300, color: '#1e293b', margin: 0 },
  subTitle: { fontSize: '0.8rem', fontWeight: 300, color: colors.primary, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' },
  badge: { padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 300, textTransform: 'uppercase', display: 'inline-flex', alignItems: 'center', gap: '6px' },
  avatar: { width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.8)', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' },
  
  // GLOW BUTTONS
  btnPrimary: {
    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%)`,
    color: 'white',
    border: 'none',
    padding: '10px 24px',
    borderRadius: '50px',
    fontWeight: 300,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    boxShadow: `0 0 15px ${colors.primaryGlow}`, // Glow effect
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  btnSecondary: {
    background: 'rgba(255,255,255,0.5)',
    color: colors.text,
    border: `1px solid ${colors.glassBorder}`,
    padding: '10px 20px',
    borderRadius: '50px',
    fontWeight: 300,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backdropFilter: 'blur(4px)',
  },
  // MODAL OVERLAY
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.3)',
    backdropFilter: 'blur(8px)', // Glassmorphism background blur
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    background: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(20px)',
    borderRadius: '24px',
    padding: '32px',
    width: '500px',
    maxWidth: '90%',
    boxShadow: '0 20px 50px rgba(0,0,0,0.1)',
    border: '1px solid rgba(255,255,255,0.8)',
    animation: 'fadeIn 0.3s ease-out',
  },
  inputGroup: {
    marginBottom: '16px',
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    borderRadius: '12px',
    border: '1px solid rgba(0,0,0,0.1)',
    background: 'rgba(255,255,255,0.6)',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  }
};

const ContactApp = () => {
  // --- STATE ---
  const [contacts, setContacts] = useState<Contact[]>([
    {
      id: 'c1',
      firstName: 'Almaz', lastName: 'Bekele',
      company: 'Oromia Fertilizers Ltd', role: 'Directrice Commerciale',
      type: 'FOURNISSEUR',
      email: 'almaz.b@oromiafert.et', phone: '+251 91 123 4567',
      location: 'Adama, Oromia', address: 'Zone Industrielle, Bâtiment 4',
      createdAt: '2024-01-10'
    },
    {
      id: 'c2',
      firstName: 'Dawit', lastName: 'Yilma',
      company: 'AgriConsult Experts', role: 'Agronome Senior',
      type: 'EXPERT',
      email: 'dawit.y@agriconsult.com', phone: '+251 93 444 5555',
      location: 'Ethiopia', address: 'Bole Road, Tower 2',
      createdAt: '2024-02-15'
    }
  ]);
  
  const [filterType, setFilterType] = useState<ContactType | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ContactFormData>({
    firstName: '', lastName: '', company: '', role: '', 
    type: 'CLIENT', email: '', phone: '', location: '', address: ''
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- HELPERS & LOGIC ---

  const getTypeColor = (type: ContactType) => {
    switch (type) {
      case 'CLIENT': return colors.client;
      case 'FOURNISSEUR': return colors.supplier;
      case 'EXPERT': return colors.expert;
      case 'GOUVERNEMENT': return colors.government;
      case 'EMPLOYÉ': return colors.employee;
      default: return colors.textLight;
    }
  };

  const getNewCount = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    return contacts.filter(c => {
      const d = new Date(c.createdAt);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    }).length;
  }, [contacts]);

  const filteredContacts = useMemo(() => {
    return contacts.filter(c => {
      const matchType = filterType === 'ALL' || c.type === filterType;
      const matchSearch = (c.firstName + ' ' + c.lastName + c.company).toLowerCase().includes(searchQuery.toLowerCase());
      return matchType && matchSearch;
    });
  }, [contacts, filterType, searchQuery]);

  // --- CRUD OPERATIONS ---

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      firstName: '', lastName: '', company: '', role: '', 
      type: 'CLIENT', email: '', phone: '', location: '', address: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (contact: Contact) => {
    setEditingId(contact.id);
    setFormData({
      firstName: contact.firstName, lastName: contact.lastName,
      company: contact.company, role: contact.role,
      type: contact.type, email: contact.email,
      phone: contact.phone, location: contact.location, address: contact.address
    });
    setIsModalOpen(true);
  };

  const validateForm = (): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.firstName || !formData.lastName) { alert("Nom et Prénom requis"); return false; }
    if (!formData.phone) { alert("Téléphone requis"); return false; }
    if (!emailRegex.test(formData.email)) { alert("Format email invalide"); return false; }
    return true;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    if (editingId) {
      setContacts(prev => prev.map(c => c.id === editingId ? { ...c, ...formData } : c));
    } else {
      const newContact: Contact = {
        id: `c${Date.now()}`,
        ...formData,
        createdAt: new Date().toISOString()
      };
      setContacts(prev => [...prev, newContact]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Confirmer la suppression ? Cette action est synchronisée avec l'équipe.")) {
      setContacts(prev => prev.filter(c => c.id !== id));
    }
  };

  // --- IMPORT LOGIC ---
  const triggerImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Simulation d'importation (Parsing simplifié)
      const reader = new FileReader();
      reader.onload = () => {
        // Simulation: Add dummy contacts to show how it works
        const importedContacts: Contact[] = [
           { 
             id: `imp${Date.now()}`, firstName: 'Importé', lastName: 'Exemple', 
             company: 'Import Ltd', role: 'Nouveau', type: 'CLIENT', 
             email: 'import@test.com', phone: '+251 00 000 0000', 
             location: 'Imported City', address: 'Digital Ave', createdAt: new Date().toISOString() 
           }
        ];
        setContacts(prev => [...prev, ...importedContacts]);
        alert("Contacts importés et synchronisés avec succès.");
      };
      reader.readAsText(file);
    }
  };

  // --- RENDERERS ---

  // 1. STATS WIDGET (CLEANED)
  const renderStatsWidget = () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '8px' }}>
      <div style={{ ...styles.card, padding: '20px', display: 'flex', alignItems: 'center', gap: '20px', background: 'rgba(255,255,255,0.7)' }}>
        <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: `${colors.primary}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Users size={28} color={colors.primary} />
        </div>
        <div>
          <div style={{ fontSize: '12px', color: colors.textLight, fontWeight: 300, textTransform: 'uppercase' }}>Total Contacts (Collaborative)</div>
          <div style={{ fontSize: '2rem', fontWeight: 300, color: colors.text, textShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>{contacts.length}</div>
        </div>
      </div>
      
      <div style={{ ...styles.card, padding: '20px', display: 'flex', alignItems: 'center', gap: '20px', background: 'rgba(255,255,255,0.7)' }}>
        <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: '#3b82f620', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <UserPlus size={28} color="#3b82f6" />
        </div>
        <div>
          <div style={{ fontSize: '12px', color: colors.textLight, fontWeight: 300, textTransform: 'uppercase' }}>New (This month)</div>
          <div style={{ fontSize: '2rem', fontWeight: 300, color: colors.text, textShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>{getNewCount}</div>
        </div>
      </div>
    </div>
  );

  // 2. MODAL FORM
  const renderModal = () => (
    <div style={styles.modalOverlay}>
      <div style={styles.modalContent}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 300 }}>{editingId ? 'Edit Contact' : 'New Contact'}</h2>
          <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={24} /></button>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div style={styles.inputGroup}>
            <label style={{ fontSize: '12px', fontWeight: 300, marginLeft: '4px', marginBottom: '4px', display: 'block' }}>Prénom</label>
            <input style={styles.input} value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} placeholder="Ex: Almaz" />
          </div>
          <div style={styles.inputGroup}>
            <label style={{ fontSize: '12px', fontWeight: 300, marginLeft: '4px', marginBottom: '4px', display: 'block' }}>Nom</label>
            <input style={styles.input} value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} placeholder="Ex: Bekele" />
          </div>
        </div>

        <div style={styles.inputGroup}>
          <label style={{ fontSize: '12px', fontWeight: 700, marginLeft: '4px', marginBottom: '4px', display: 'block' }}>Company & Role</label>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input style={styles.input} value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} placeholder="Entreprise" />
            <input style={styles.input} value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} placeholder="Position" />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
           <div style={styles.inputGroup}>
            <label style={{ fontSize: '12px', fontWeight: 300, marginLeft: '4px', marginBottom: '4px', display: 'block' }}>Téléphone</label>
            <input style={styles.input} value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="+251..." />
           </div>
           <div style={styles.inputGroup}>
            <label style={{ fontSize: '12px', fontWeight: 300, marginLeft: '4px', marginBottom: '4px', display: 'block' }}>Email</label>
            <input style={styles.input} value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="exemple@mail.com" />
           </div>
        </div>

        <div style={styles.inputGroup}>
          <label style={{ fontSize: '12px', fontWeight: 700, marginLeft: '4px', marginBottom: '4px', display: 'block' }}>Complete Address</label>
          <input style={styles.input} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="Physical Address" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
           <div style={styles.inputGroup}>
            <label style={{ fontSize: '12px', fontWeight: 300, marginLeft: '4px', marginBottom: '4px', display: 'block' }}>City/Region</label>
            <input style={styles.input} value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="City" />
           </div>
           <div style={styles.inputGroup}>
            <label style={{ fontSize: '12px', fontWeight: 300, marginLeft: '4px', marginBottom: '4px', display: 'block' }}>Type</label>
            <select 
              style={{ ...styles.input, appearance: 'none' }} 
              value={formData.type} 
              onChange={e => setFormData({...formData, type: e.target.value as ContactType})}
            >
              <option value="CLIENT">Client</option>
              <option value="FOURNISSEUR">Fournisseur</option>
              <option value="EXPERT">Expert</option>
              <option value="GOUVERNEMENT">Gouvernement</option>
              <option value="EMPLOYÉ">Employé</option>
            </select>
           </div>
        </div>

        <button 
          onClick={handleSave}
          style={{ ...styles.btnPrimary, width: '100%', justifyContent: 'center', marginTop: '16px', padding: '14px' }}
        >
          <Save size={18} /> Save
        </button>
      </div>
    </div>
  );

  return (
    <div style={styles.container}>
      {/* HEADER */}
      <div style={styles.headerSection}>
        <div>
           <h2 style={styles.subTitle}>Relations & Network</h2>
           <h1 style={styles.h1}>Collaborative Directory</h1>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
           <input type="file" ref={fileInputRef} style={{ display: 'none' }} accept=".csv,.vcf" onChange={handleFileChange} />
           <button style={styles.btnSecondary} onClick={triggerImport}>
             <Upload size={18} /> Importer
           </button>
           <button style={styles.btnPrimary} onClick={handleOpenAdd}>
             <Plus size={18} /> Ajouter Contact
           </button>
        </div>
      </div>

      {/* STATS & FILTER */}
      {renderStatsWidget()}

      <div style={styles.mainLayout}>
        {/* SIDEBAR NAVIGATION */}
        <div style={styles.sidebar}>
          <div style={{ padding: '12px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', fontWeight: filterType === 'ALL' ? 700 : 400 }} onClick={() => setFilterType('ALL')}>
             <Users size={18} color={filterType === 'ALL' ? colors.primary : colors.textLight} /> 
             All Contacts
          </div>
          <div style={{ borderTop: `1px solid ${colors.glassBorder}`, margin: '8px 0' }}></div>
          
          {[
             { id: 'CLIENT', label: 'Clients', icon: Briefcase, color: colors.client },
             { id: 'FOURNISSEUR', label: 'Suppliers', icon: Building, color: colors.supplier },
             { id: 'EXPERT', label: 'Experts', icon: Award, color: colors.expert },
             { id: 'GOUVERNEMENT', label: 'Government', icon: Shield, color: colors.government },
             { id: 'EMPLOYÉ', label: 'Team', icon: CheckCircle, color: colors.employee },
          ].map(cat => (
             <div 
                key={cat.id} 
                style={{ 
                  padding: '12px 16px', 
                  borderRadius: '12px', 
                  cursor: 'pointer', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '12px', 
                  background: filterType === cat.id ? 'rgba(255,255,255,0.4)' : 'transparent',
                  fontWeight: filterType === cat.id ? 700 : 400
                }} 
                onClick={() => setFilterType(cat.id as ContactType)}
             >
                <cat.icon size={18} color={cat.color} />
                <span>{cat.label}</span>
             </div>
          ))}
        </div>

        {/* DIRECTORY GRID */}
        <div style={styles.contentArea}>
          <div style={{ ...styles.card, padding: '12px', display: 'flex', gap: '12px', alignItems: 'center', background: 'rgba(255,255,255,0.8)' }}>
             <Search size={20} color={colors.textLight} style={{ marginLeft: '8px' }} />
             <input 
                type="text" 
                placeholder="Recherche collaborative (Nom, Entreprise...)" 
                style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '14px', flex: 1 }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
             />
             <div style={{ width: '1px', height: '24px', background: colors.glassBorder }}></div>
             <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
                <Filter size={16} />
             </button>
          </div>

          <div style={styles.grid}>
            {filteredContacts.map(contact => (
              <div 
                key={contact.id} 
                style={styles.card}
                onMouseEnter={(e) => { 
                  e.currentTarget.style.transform = 'translateY(-4px)'; 
                  e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.08)'; 
                }}
                onMouseLeave={(e) => { 
                  e.currentTarget.style.transform = 'translateY(0)'; 
                  e.currentTarget.style.boxShadow = '0 8px 32px 0 rgba(0, 0, 0, 0.05)'; 
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ ...styles.avatar, background: `${getTypeColor(contact.type)}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 700, color: getTypeColor(contact.type) }}>
                      {contact.firstName[0]}{contact.lastName[0]}
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.1rem', color: colors.text }}>{contact.firstName} {contact.lastName}</h3>
                      <div style={{ fontSize: '12px', color: colors.textLight }}>{contact.role}</div>
                    </div>
                  </div>
                  <div style={{ ...styles.badge, background: getTypeColor(contact.type), color: 'white', boxShadow: `0 4px 10px ${getTypeColor(contact.type)}40` }}>
                    {contact.type}
                  </div>
                </div>

                <div style={{ fontSize: '13px', color: colors.text, fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                   <Building size={14} color={colors.textLight} /> {contact.company}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', color: colors.textLight, marginBottom: '20px', padding: '12px', background: 'rgba(255,255,255,0.4)', borderRadius: '12px' }}>
                   <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><Mail size={14} /> {contact.email}</div>
                   <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><Phone size={14} /> {contact.phone}</div>
                   <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><MapPin size={14} /> {contact.location}</div>
                </div>

                <div style={{ borderTop: `1px solid ${colors.glassBorder}`, paddingTop: '16px', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                   <button 
                     onClick={() => handleOpenEdit(contact)}
                     style={{ width: '36px', height: '36px', borderRadius: '50%', border: 'none', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
                   >
                      <Edit3 size={16} color={colors.textLight} />
                   </button>
                   <button 
                     onClick={() => handleDelete(contact.id)}
                     style={{ width: '36px', height: '36px', borderRadius: '50%', border: 'none', background: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
                   >
                      <Trash2 size={16} color="#dc2626" />
                   </button>
                </div>
              </div>
            ))}
            
            {/* Add Card (Placeholder style) */}
            <div 
              onClick={handleOpenAdd}
              style={{ ...styles.card, border: '2px dashed rgba(203, 213, 225, 0.6)', background: 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', cursor: 'pointer' }}
            >
               <div style={{ flexDirection: 'column', display: 'flex', alignItems: 'center', gap: '16px' }}>
                 <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                    <Plus size={24} color={colors.textLight} />
                 </div>
                 <h3 style={{ fontSize: '1rem', color: colors.textLight, margin: 0 }}>Ajouter Contact</h3>
               </div>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && renderModal()}
    </div>
  );
};

export default ContactApp;