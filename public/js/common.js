document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('a[href^="/"]').forEach((link) => {
        link.addEventListener('click', () => link.classList.add('loading'));
    });
});
