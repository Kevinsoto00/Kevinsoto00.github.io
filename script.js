const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

menuButton.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", isOpen);
});

document.querySelectorAll(".nav a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

document.getElementById("year").textContent = new Date().getFullYear();
// ==================================
// CONEXIÓN CON GITHUB
// ==================================

const githubUser = "Kevinsoto00";

async function loadGitHubProjects() {

    const container = document.getElementById("github-projects");

    try {

        const response = await fetch(
            `https://api.github.com/users/${githubUser}/repos?sort=updated&per_page=10`
        );

        if (!response.ok) {
            throw new Error("Error al conectar con GitHub");
        }

        const repos = await response.json();

        const projects = repos.filter(repo =>
            !repo.fork && repo.name !== githubUser
        );

        container.innerHTML = "";

        projects.forEach(repo => {

            const card = document.createElement("article");
            card.className = "project-card";

            const title = document.createElement("h3");
            title.textContent = repo.name;

            const description = document.createElement("p");
            description.textContent =
                repo.description || "Proyecto de desarrollo de software.";

            const language = document.createElement("div");
            language.className = "tags";

            const tag = document.createElement("span");
            tag.textContent = repo.language || "Software Development";

            language.appendChild(tag);

            const link = document.createElement("a");
            link.href = repo.html_url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Ver repositorio ↗";

            card.append(title, description, language, link);

            container.appendChild(card);

        });

    } catch (error) {

        container.textContent =
            "No fue posible cargar los proyectos de GitHub.";

        console.error(error);

    }
}

loadGitHubProjects();