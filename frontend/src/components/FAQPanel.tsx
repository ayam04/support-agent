'use client';

const FAQ_SECTIONS = [
    {
        title: "About",
        content: "GameStop is the world's largest video game retailer offering new and pre-owned video games, consoles, accessories, and collectibles."
    },
    {
        title: "Products",
        items: [
            "Video Games - PS, Xbox, Nintendo, PC",
            "Consoles - PS5, Xbox Series X/S, Switch",
            "Accessories - Controllers, headsets, chairs",
            "Collectibles - Funko Pops, figures, cards"
        ]
    },
    {
        title: "Pro Rewards",
        items: [
            "$14.99/year membership",
            "2% back on all purchases",
            "Exclusive member offers",
            "Extra trade-in credit"
        ]
    },
    {
        title: "Shipping",
        items: [
            "Free shipping over $35",
            "Standard: 3-7 days ($5.99)",
            "Express: 1-3 days ($12.99)"
        ]
    },
    {
        title: "Returns",
        items: [
            "New: 30-day return",
            "Pre-owned games: 7-day return",
            "Pre-owned consoles: 30-day"
        ]
    },
    {
        title: "Trade-In",
        content: "Trade games, consoles, accessories for store credit or cash. Pro members get extra credit."
    },
    {
        title: "Support",
        items: [
            "Mon-Sat: 10AM - 9PM",
            "Sun: 11AM - 6PM",
            "Phone: 1-800-883-8895"
        ]
    }
];

export default function FAQPanel() {
    return (
        <div className="faq-panel">
            <div className="faq-header">
                <div className="faq-logo">G</div>
                <div className="faq-header-text">
                    <div className="faq-title">GameStop</div>
                    <div className="faq-subtitle">Knowledge Base</div>
                </div>
            </div>
            <div className="faq-content">
                {FAQ_SECTIONS.map((section, index) => (
                    <div key={index} className="faq-section">
                        <h3 className="faq-section-title">{section.title}</h3>
                        {section.content && (
                            <p className="faq-section-text">{section.content}</p>
                        )}
                        {section.items && (
                            <ul className="faq-section-list">
                                {section.items.map((item, i) => (
                                    <li key={i}>{item}</li>
                                ))}
                            </ul>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
