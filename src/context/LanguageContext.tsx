import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'ar' | 'fr';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation
    dashboard: 'Dashboard',
    products: 'Products',
    sales: 'Sales',
    reports: 'Reports',
    settings: 'Settings',
    logout: 'Logout',
    
    // Dashboard
    total_products: 'Total Products',
    total_sales: 'Total Sales',
    total_profit: 'Total Profit',
    low_stock: 'Low Stock Alerts',
    best_selling: 'Best Selling Products',
    recent_sales: 'Recent Sales',
    no_sales_yet: 'No sales recorded yet.',
    dashboard_desc: 'Overview of your market performance.',
    items_in_inventory: 'Items in inventory',
    transactions_completed: 'Transactions completed',
    net_earnings: 'Net earnings',
    items_needing_restock: 'Items needing restock',
    units_sold: 'units sold',
    no_recent_transactions: 'No recent transactions.',
    access_denied: 'Access Denied',
    admin_only_dashboard: 'Only administrators can view the dashboard.',
    
    // Products
    add_product: 'Add Product',
    add_new_product: 'Add New Product',
    edit_product: 'Edit Product',
    delete_product: 'Delete Product',
    product_name: 'Product Name',
    quantity: 'Quantity',
    purchase_price: 'Purchase Price',
    selling_price: 'Selling Price',
    category: 'Category',
    search_placeholder: 'Search products by name or category...',
    all_categories: 'All Categories',
    stock: 'Stock',
    actions: 'Actions',
    save: 'Save',
    cancel: 'Cancel',
    update: 'Update',
    products_desc: 'Manage your inventory items.',
    search_products: 'Search products...',
    no_products: 'No products found.',
    initial_stock: 'Initial Stock',
    confirm_product_delete: 'Are you sure you want to delete this product?',
    buy: 'Buy',
    sell: 'Sell',
    
    // Sales
    new_sale: 'New Sale',
    select_product: 'Select a product...',
    add_to_cart: 'Add to Cart',
    cart: 'Cart',
    total: 'Total',
    complete_sale: 'Complete Sale',
    empty_cart: 'Your cart is empty.',
    insufficient_stock: 'Insufficient stock!',
    sale_completed: 'Sale completed successfully!',
    sales_desc: 'Create and manage sales transactions.',
    checkout: 'Checkout',
    items: 'items',
    select_products_to_add: 'Select products to add to cart.',
    search_products_by_name: 'Search products by name...',
    no_available_products: 'No available products found.',
    recent_sales_history: 'Recent Sales History',
    current_cart: 'Current Cart',
    each: 'each',
    start_adding_products: 'Start adding products to checkout.',
    processing: 'Processing...',
    
    // Reports
    analytics: 'Analytics & Reports',
    sales_trend: 'Sales Trend (Last 7 Days)',
    profit_performance: 'Profit Performance',
    sales_by_product: 'Sales by Product',
    revenue: 'Revenue',
    profit: 'Profit',
    reports_desc: 'View detailed sales and profit reports.',
    deep_dive_market_data: 'Deep dive into your market data.',
    sales_distribution: 'Sales Distribution',
    top_performing_products: 'Top Performing Products',
    
    // Settings
    product_categories: 'Product Categories',
    add_category: 'Add Category',
    edit_category: 'Edit Category',
    category_name: 'Category Name',
    user_management: 'User Management',
    add_user_gmail: 'Add New User by Gmail',
    add_user: 'Add User',
    normal_user: 'Normal User',
    admin: 'Administrator',
    restricted_access: 'Restricted Access',
    restricted_msg: 'You are logged in as a normal user. Some settings and deletion capabilities are restricted to administrators.',
    settings_desc: 'Manage application configuration and categories.',
    loading_categories: 'Loading categories...',
    no_categories: 'No categories defined.',
    adding: 'Adding...',
    pre_auth_msg: '* Pre-authorized users will automatically get their assigned role when they first log in.',
    language_settings: 'Language Settings',
    select_language: 'Select Language',
    lang_desc: 'Choose your preferred interface language.',
    
    // Common
    loading: 'Loading...',
    no_data: 'No data available.',
    confirm_delete: 'Are you sure you want to delete this?',
    confirm_category_delete: 'Are you sure? Deleting a category might affect product filtering.',
    success: 'Success',
    error: 'Error',
    language: 'Language',
    theme: 'Theme',
    light: 'Light',
    dark: 'Dark',
    add: 'Add',
    edit: 'Edit',
    delete: 'Delete',
    newSale: 'New Sale',
    product: 'Product',
    price: 'Price',
    
    // Login
    login_title: 'MiniMarket Pro',
    login_desc: 'Manage your market inventory and sales with ease.',
    continue_with_google: 'Continue with Google',
    signing_in: 'Signing in...',
    login_error: 'Failed to sign in with Google. Please try again.',
    terms_privacy_msg: 'By signing in, you agree to our Terms of Service and Privacy Policy.'
  },
  ar: {
    // Navigation
    dashboard: 'لوحة التحكم',
    products: 'المنتجات',
    sales: 'المبيعات',
    reports: 'التقارير',
    settings: 'الإعدادات',
    logout: 'تسجيل الخروج',
    
    // Dashboard
    total_products: 'إجمالي المنتجات',
    total_sales: 'إجمالي المبيعات',
    total_profit: 'إجمالي الربح',
    low_stock: 'تنبيهات انخفاض المخزون',
    best_selling: 'المنتجات الأكثر مبيعاً',
    recent_sales: 'المبيعات الأخيرة',
    no_sales_yet: 'لم يتم تسجيل مبيعات بعد.',
    dashboard_desc: 'نظرة عامة على أداء السوق الخاص بك.',
    items_in_inventory: 'العناصر في المخزون',
    transactions_completed: 'المعاملات المكتملة',
    net_earnings: 'صافي الأرباح',
    items_needing_restock: 'العناصر التي تحتاج إلى إعادة تخزين',
    units_sold: 'وحدة مباعة',
    no_recent_transactions: 'لا توجد معاملات أخيرة.',
    access_denied: 'تم رفض الوصول',
    admin_only_dashboard: 'يمكن للمسؤولين فقط عرض لوحة التحكم.',
    
    // Products
    add_product: 'إضافة منتج',
    add_new_product: 'إضافة منتج جديد',
    edit_product: 'تعديل منتج',
    delete_product: 'حذف منتج',
    product_name: 'اسم المنتج',
    quantity: 'الكمية',
    purchase_price: 'سعر الشراء',
    selling_price: 'سعر البيع',
    category: 'الفئة',
    search_placeholder: 'البحث عن المنتجات بالاسم أو الفئة...',
    all_categories: 'جميع الفئات',
    stock: 'المخزون',
    actions: 'الإجراءات',
    save: 'حفظ',
    cancel: 'إلغاء',
    update: 'تحديث',
    products_desc: 'إدارة عناصر المخزون الخاصة بك.',
    search_products: 'البحث عن المنتجات...',
    no_products: 'لم يتم العثور على منتجات.',
    initial_stock: 'المخزون الأولي',
    confirm_product_delete: 'هل أنت متأكد أنك تريد حذف هذا المنتج؟',
    buy: 'شراء',
    sell: 'بيع',
    
    // Sales
    new_sale: 'بيع جديد',
    select_product: 'اختر منتجاً...',
    add_to_cart: 'إضافة إلى السلة',
    cart: 'السلة',
    total: 'المجموع',
    complete_sale: 'إتمام البيع',
    empty_cart: 'سلتك فارغة.',
    insufficient_stock: 'المخزون غير كافٍ!',
    sale_completed: 'تمت عملية البيع بنجاح!',
    sales_desc: 'إنشاء وإدارة معاملات المبيعات.',
    checkout: 'الدفع',
    items: 'عناصر',
    select_products_to_add: 'اختر المنتجات لإضافتها إلى السلة.',
    search_products_by_name: 'البحث عن المنتجات بالاسم...',
    no_available_products: 'لم يتم العثور على منتجات متاحة.',
    recent_sales_history: 'سجل المبيعات الأخيرة',
    current_cart: 'السلة الحالية',
    each: 'لكل واحد',
    start_adding_products: 'ابدأ بإضافة المنتجات لإتمام البيع.',
    processing: 'جاري المعالجة...',
    
    // Reports
    analytics: 'التحليلات والتقارير',
    sales_trend: 'اتجاه المبيعات (آخر 7 أيام)',
    profit_performance: 'أداء الأرباح',
    sales_by_product: 'المبيعات حسب المنتج',
    revenue: 'الإيرادات',
    profit: 'الربح',
    reports_desc: 'عرض تقارير المبيعات والأرباح المفصلة.',
    deep_dive_market_data: 'تعمق في بيانات السوق الخاصة بك.',
    sales_distribution: 'توزيع المبيعات',
    top_performing_products: 'المنتجات الأعلى أداءً',
    
    // Settings
    product_categories: 'فئات المنتجات',
    add_category: 'إضافة فئة',
    edit_category: 'تعديل فئة',
    category_name: 'اسم الفئة',
    user_management: 'إدارة المستخدمين',
    add_user_gmail: 'إضافة مستخدم جديد عبر Gmail',
    add_user: 'إضافة مستخدم',
    normal_user: 'مستخدم عادي',
    admin: 'مدير',
    restricted_access: 'وصول مقيد',
    restricted_msg: 'أنت مسجل كـ مستخدم عادي. بعض الإعدادات وقدرات الحذف مقيدة للمديرين فقط.',
    settings_desc: 'إدارة تكوين التطبيق والفئات.',
    loading_categories: 'جاري تحميل الفئات...',
    no_categories: 'لم يتم تحديد فئات.',
    adding: 'جاري الإضافة...',
    pre_auth_msg: '* سيحصل المستخدمون المصرح لهم مسبقاً تلقائياً على دورهم المعين عند تسجيل دخولهم لأول مرة.',
    language_settings: 'إعدادات اللغة',
    select_language: 'اختر اللغة',
    lang_desc: 'اختر لغة الواجهة المفضلة لديك.',
    
    // Common
    loading: 'جاري التحميل...',
    no_data: 'لا توجد بيانات متاحة.',
    confirm_delete: 'هل أنت متأكد أنك تريد الحذف؟',
    confirm_category_delete: 'هل أنت متأكد؟ قد يؤثر حذف الفئة على تصفية المنتجات.',
    success: 'نجاح',
    error: 'خطأ',
    language: 'اللغة',
    theme: 'المظهر',
    light: 'فاتح',
    dark: 'داكن',
    add: 'إضافة',
    edit: 'تعديل',
    delete: 'حذف',
    newSale: 'بيع جديد',
    product: 'المنتج',
    price: 'السعر',
    
    // Login
    login_title: 'ميني ماركت برو',
    login_desc: 'إدارة مخزون السوق والمبيعات الخاصة بك بكل سهولة.',
    continue_with_google: 'المتابعة باستخدام جوجل',
    signing_in: 'جاري تسجيل الدخول...',
    login_error: 'فشل تسجيل الدخول باستخدام جوجل. يرجى المحاولة مرة أخرى.',
    terms_privacy_msg: 'بتسجيل الدخول، فإنك توافق على شروط الخدمة وسياسة الخصوصية الخاصة بنا.'
  },
  fr: {
    // Navigation
    dashboard: 'Tableau de bord',
    products: 'Produits',
    sales: 'Ventes',
    reports: 'Rapports',
    settings: 'Paramètres',
    logout: 'Déconnexion',
    
    // Dashboard
    total_products: 'Total Produits',
    total_sales: 'Total Ventes',
    total_profit: 'Bénéfice Total',
    low_stock: 'Alertes Stock Faible',
    best_selling: 'Produits les plus vendus',
    recent_sales: 'Ventes Récentes',
    no_sales_yet: 'Aucune vente enregistrée.',
    dashboard_desc: 'Aperçu de la performance de votre marché.',
    items_in_inventory: 'Articles en inventaire',
    transactions_completed: 'Transactions terminées',
    net_earnings: 'Gains nets',
    items_needing_restock: 'Articles à réapprovisionner',
    units_sold: 'unités vendues',
    no_recent_transactions: 'Aucune transaction récente.',
    access_denied: 'Accès Refusé',
    admin_only_dashboard: 'Seuls les administrateurs peuvent consulter le tableau de bord.',
    
    // Products
    add_product: 'Ajouter Produit',
    add_new_product: 'Ajouter Nouveau Produit',
    edit_product: 'Modifier Produit',
    delete_product: 'Supprimer Produit',
    product_name: 'Nom du Produit',
    quantity: 'Quantité',
    purchase_price: 'Prix d\'Achat',
    selling_price: 'Prix de Vente',
    category: 'Catégorie',
    search_placeholder: 'Rechercher par nom ou catégorie...',
    all_categories: 'Toutes les catégories',
    stock: 'Stock',
    actions: 'Actions',
    save: 'Enregistrer',
    cancel: 'Annuler',
    update: 'Mettre à jour',
    products_desc: 'Gérez vos articles en stock.',
    search_products: 'Rechercher des produits...',
    no_products: 'Aucun produit trouvé.',
    initial_stock: 'Stock Initial',
    confirm_product_delete: 'Êtes-vous sûr de vouloir supprimer ce produit ?',
    buy: 'Achat',
    sell: 'Vente',
    
    // Sales
    new_sale: 'Nouvelle Vente',
    select_product: 'Sélectionner un produit...',
    add_to_cart: 'Ajouter au Panier',
    cart: 'Panier',
    total: 'Total',
    complete_sale: 'Terminer la Vente',
    empty_cart: 'Votre panier est vide.',
    insufficient_stock: 'Stock insuffisant !',
    sale_completed: 'Vente terminée avec succès !',
    sales_desc: 'Créer et gérer les transactions de vente.',
    checkout: 'Paiement',
    items: 'articles',
    select_products_to_add: 'Sélectionnez des produits à ajouter au panier.',
    search_products_by_name: 'Rechercher des produits par nom...',
    no_available_products: 'Aucun produit disponible trouvé.',
    recent_sales_history: 'Historique des ventes récentes',
    current_cart: 'Panier actuel',
    each: 'chacun',
    start_adding_products: 'Commencez à ajouter des produits pour passer à la caisse.',
    processing: 'Traitement en cours...',
    
    // Reports
    analytics: 'Analyses et Rapports',
    sales_trend: 'Tendance des Ventes (7 derniers jours)',
    profit_performance: 'Performance des Bénéfices',
    sales_by_product: 'Ventes par Produit',
    revenue: 'Revenu',
    profit: 'Bénéfice',
    reports_desc: 'Consulter les rapports détaillés des ventes et bénéfices.',
    deep_dive_market_data: 'Plongez dans vos données de marché.',
    sales_distribution: 'Distribution des ventes',
    top_performing_products: 'Produits les plus performants',
    
    // Settings
    product_categories: 'Catégories de Produits',
    add_category: 'Ajouter Catégorie',
    edit_category: 'Modifier Catégorie',
    category_name: 'Nom de la Catégorie',
    user_management: 'Gestion des Utilisateurs',
    add_user_gmail: 'Ajouter Utilisateur via Gmail',
    add_user: 'Ajouter Utilisateur',
    normal_user: 'Utilisateur Normal',
    admin: 'Administrateur',
    restricted_access: 'Accès Restreint',
    restricted_msg: 'Vous êtes connecté en tant qu\'utilisateur normal. Certains paramètres et capacités de suppression sont réservés aux administrateurs.',
    settings_desc: 'Gérer la configuration de l\'application et les catégories.',
    loading_categories: 'Chargement des catégories...',
    no_categories: 'Aucune catégorie définie.',
    adding: 'Ajout en cours...',
    pre_auth_msg: '* Les utilisateurs pré-autorisés recevront automatiquement leur rôle attribué lors de leur première connexion.',
    language_settings: 'Paramètres de langue',
    select_language: 'Choisir la langue',
    lang_desc: 'Choisissez votre langue d\'interface préférée.',
    
    // Common
    loading: 'Chargement...',
    no_data: 'Aucune donnée disponible.',
    confirm_delete: 'Êtes-vous sûr de vouloir supprimer ?',
    confirm_category_delete: 'Êtes-vous sûr ? La suppression d\'une catégorie peut affecter le filtrage des produits.',
    success: 'Succès',
    error: 'Erreur',
    language: 'Langue',
    theme: 'Thème',
    light: 'Clair',
    dark: 'Sombre',
    add: 'Ajouter',
    edit: 'Modifier',
    delete: 'Supprimer',
    newSale: 'Nouvelle Vente',
    product: 'Produit',
    price: 'Prix',
    
    // Login
    login_title: 'MiniMarket Pro',
    login_desc: 'Gérez votre inventaire de marché et vos ventes en toute simplicité.',
    continue_with_google: 'Continuer avec Google',
    signing_in: 'Connexion en cours...',
    login_error: 'Échec de la connexion avec Google. Veuillez réessayer.',
    terms_privacy_msg: 'En vous connectant, vous acceptez nos conditions d\'utilisation et notre politique de confidentialité.'
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('app-language');
    return (saved as Language) || 'en';
  });

  useEffect(() => {
    localStorage.setItem('app-language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  const isRTL = language === 'ar';

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
