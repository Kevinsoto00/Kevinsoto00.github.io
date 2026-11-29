// ==================================
// PORTAFOLIO KEVIN SOTO
// NAVEGACION INTERACTIVA
// ==================================

document.addEventListener("DOMContentLoaded", () => {

    const pages = document.querySelectorAll("[data-page]");
    const navLinks = document.querySelectorAll("[data-page-target]");

    // ==================================
    // CAMBIAR DE PANTALLA
    // ==================================

function showPage(pageName, updateHistory = true) {
        const selectedPage = document.querySelectorAll(
            `[data-page="${pageName}"]`
        );

        if (!selectedPage.length) return;

        pages.forEach(page => {
            page.classList.remove("active-page");
        });

        selectedPage.forEach(page => {
            page.classList.add("active-page");
        });

        navLinks.forEach(link => {

            link.classList.toggle(
                "active-link",
                link.dataset.pageTarget === pageName
            );

        });

       if (updateHistory) {
    history.pushState(
        { page: pageName },
        "",
        `#${pageName}`
    );
}

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        // Cerrar menú móvil
        const nav = document.querySelector(".nav");
        const menuButton = document.querySelector(".menu-toggle");

        if (nav && menuButton) {
            nav.classList.remove("open");
            menuButton.setAttribute("aria-expanded", "false");
        }
    }

    // ==================================
    // CLIC EN EL MENÚ
    // ==================================

    navLinks.forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();

            showPage(link.dataset.pageTarget);

        });

    });

    // ==================================
    // BOTONES INTERNOS
    // ==================================

    document.querySelectorAll("[data-go]").forEach(button => {

        button.addEventListener("click", () => {

            showPage(button.dataset.go);

        });

    });

    // ==================================
    // REGRESAR CON EL NAVEGADOR
    // ==================================

    window.addEventListener("popstate", () => {

        const pageName = location.hash.substring(1) || "inicio";

        const exists = document.querySelector(
            `[data-page="${pageName}"]`
        );

showPage(exists ? pageName : "inicio", false);
    });

    // ==================================
    // MENÚ PARA CELULARES
    // ==================================

    const menuButton = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".nav");

    if (menuButton && nav) {

        menuButton.addEventListener("click", () => {

            const isOpen = nav.classList.toggle("open");

            menuButton.setAttribute("aria-expanded", isOpen);

        });

    }

    // ==================================
    // AÑO AUTOMÁTICO
    // ==================================

    const year = document.getElementById("year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

    // ==================================
    // CONEXIÓN CON GITHUB
    // ==================================

    async function loadGitHubProjects() {

        const container = document.getElementById("github-projects");

        if (!container) return;

        const githubUser = "Kevinsoto00";

        try {

            const response = await fetch(
                `https://api.github.com/users/${githubUser}/repos?sort=updated&per_page=20`
            );

            if (!response.ok) {
                throw new Error("No se pudieron cargar los repositorios");
            }

            const repos = await response.json();

            const projects = repos.filter(repo =>
                !repo.fork &&
                repo.name !== `${githubUser}.github.io`
            );

            container.innerHTML = "";

            if (projects.length === 0) {

                container.textContent = "Todavía no hay proyectos disponibles.";

                return;

            }

            projects.forEach(repo => {

                const card = document.createElement("article");

                card.className = "project-card";

                const title = document.createElement("h3");

                title.textContent = repo.name;

                const description = document.createElement("p");

                description.textContent =
                    repo.description ||
                    "Proyecto de desarrollo de software.";

                const tags = document.createElement("div");

                tags.className = "tags";

                const language = document.createElement("span");

                language.textContent =
                    repo.language || "Software Development";

                tags.appendChild(language);

                const link = document.createElement("a");

                link.href = repo.html_url;

                link.target = "_blank";

                link.rel = "noopener noreferrer";

                link.textContent = "Ver repositorio ↗";

                card.append(
                    title,
                    description,
                    tags,
                    link
                );

                container.appendChild(card);

            });

        } catch (error) {

            console.error(error);

            container.textContent =
                "No fue posible conectar con GitHub.";

        }

    }
    // ==================================
// ENTRAR AL PORTAFOLIO
// ==================================

const enterButton = document.getElementById("enter-portfolio");
const welcomeScreen = document.getElementById("welcome-screen");

if (enterButton && welcomeScreen) {

    enterButton.addEventListener("click", () => {

        welcomeScreen.classList.add("welcome-hidden");

        document.body.classList.remove("welcome-active");

        setTimeout(() => {
            welcomeScreen.style.display = "none";
        }, 600);

    });

}

    // ==================================
    // INICIAR PORTAFOLIO
    // ==================================

    const initialPage = location.hash.substring(1) || "inicio";

    const validPage = document.querySelector(
        `[data-page="${initialPage}"]`
    );

showPage(validPage ? initialPage : "inicio", false);
    loadGitHubProjects();

});