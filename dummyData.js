const articles = [
    { id: "1", title: "Why Redis is Insanely Fast", content: "Memory is faster than disk..." },
    { id: "2", title: "Node.js Best Practices", content: "Always handle your promises..." },
    { id: "3", title: "The Future of APIs", content: "GraphQL vs REST..." },
    { id: "4", title: "CSS Tricks You Didn't Know", content: "Flexbox and Grid..." },
    { id: "5", title: "Understanding Big O Notation", content: "Time complexity matters..." }
];

const fetchArticlesFromDB = () => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(articles);
        }, 2000);
    });
};

module.exports = { fetchArticlesFromDB, articles };