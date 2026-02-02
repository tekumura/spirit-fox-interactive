const CONFIG = {
    isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768,
    
    translations: {
        en: {
            aboutBtn: "About",
            title: "SPIRIT FOX",
            subtitle: "Digital Mystique",
            hint: () => CONFIG.isMobile ? "Swipe to rotate" : "Move cursor to look around",
            modalTitle: "About the Spirit Fox",
            modalContent: "The Spirit Fox represents the intersection of ancient mysticism and digital artistry."
        },
        ru: {
            aboutBtn: "О Проекте",
            title: "ДУХ ЛИСЫ",
            subtitle: "Цифровая Мистика",
            hint: () => CONFIG.isMobile ? "Свайп для вращения" : "Двигай мышью для обзора",
            modalTitle: "О Духе Лисы",
            modalContent: "Дух Лисы олицетворяет пересечение древнего мистицизма и цифрового искусства."
        }
    }
};
