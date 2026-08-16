export const ar = {
  common: {
    appName: '__DISPLAY_NAME_AR__',
    offline: 'أنت غير متصل. قد لا يتوفر بعض المحتوى.',
    back: 'رجوع',
    next: 'التالي',
    skip: 'تخطي',
    getStarted: 'ابدأ',
    resetOnboarding: 'عرض التعريف بالتطبيق مجدداً',
    showPassword: 'إظهار كلمة المرور',
    hidePassword: 'إخفاء كلمة المرور',
    appearance: 'المظهر',
    appearanceSystem: 'النظام',
    appearanceLight: 'فاتح',
    appearanceDark: 'داكن',
    cancel: 'إلغاء',
  },
  tabs: {
    home: 'الرئيسية',
    settings: 'الإعدادات',
  },
  onboarding: {
    language: 'اللغة',
    slide1: {
      title: 'أساس قوي',
      description:
        'بنية منظمة ومكوّنات مشتركة تساعدك على التركيز في تطوير المنتج.',
    },
    slide2: {
      title: 'أداء جيد من البداية',
      description:
        'إدارة حالة مركزة وتنقل أصلي وقواعد عملية للأداء أصبحت جاهزة.',
    },
    slide3: {
      title: 'جاهز للبناء',
      description:
        'أضف ميزات المنتج دون الحاجة إلى استبدال البنية الأساسية للتطبيق.',
    },
  },
  ready: {
    title: '__DISPLAY_NAME_AR__ جاهز',
    description:
      'أضف أول ميزة للمنتج داخل src/features ثم سجّل مسارها في المكدس أو التبويبات داخل src/app/navigation.',
  },
  settings: {
    title: 'الإعدادات',
    description:
      'اللغة والمظهر وأدوات الأساس هنا إلى أن تضيف إعدادات المنتج.',
    languageConfirmTitle: 'تغيير اللغة؟',
    languageConfirmMessage:
      'سيُعاد تشغيل التطبيق لتطبيق {{language}}. سيتم الاحتفاظ بموضعك في التطبيق قدر الإمكان.',
    languageConfirmAction: 'تغيير وإعادة التشغيل',
  },
  errors: {
    unexpectedTitle: 'حدث خطأ غير متوقع',
    unexpectedDescription: 'حاول مرة أخرى. إذا استمر الخطأ فأعد تشغيل التطبيق.',
    retry: 'إعادة المحاولة',
  },
} as const;
