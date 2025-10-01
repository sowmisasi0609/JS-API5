const profileDiv = document.getElementById("profile");
const reposDiv = document.getElementById("repos");

// --- PROMISE FUNCTION: getUser ---
function getUser(username){
  return new Promise((resolve, reject)=>{
    fetch(`https://api.github.com/users/${username}`)
      .then(res=>{
        if(res.status===404) reject("User not found!");
        else return res.json();
      })
      .then(data => resolve(data))
      .catch(err => reject("Network Error: "+err.message));
  });
}

// --- ASYNC/AWAIT: fetch profile + repos ---
async function fetchProfile(username){
  try {
    profileDiv.innerHTML = "<p>Loading profile...</p>";
    reposDiv.innerHTML = "<p>Loading repos...</p>";

    // Fetch profile
    const profile = await getUser(username);

    // Cache last searched user
    localStorage.setItem("lastUser", username);

    // Fetch repos and followers in parallel
    const [repos, followers] = await Promise.all([
      fetch(`https://api.github.com/users/${username}/repos`).then(r=>r.json()),
      fetch(`https://api.github.com/users/${username}/followers`).then(r=>r.json())
    ]);

    renderProfile(profile, followers.length);
    renderRepos(repos);
  } catch(err){
    profileDiv.innerHTML = `<p style="color:red;">Error: ${err}</p>`;
    reposDiv.innerHTML = "";
  }
}

// Render profile
function renderProfile(profile, followerCount){
  profileDiv.innerHTML = `
    <img src="${profile.avatar_url}" alt="Avatar">
    <h2>${profile.login}</h2>
    <p>${profile.bio || "No bio available."}</p>
    <p>Followers: ${followerCount} | Repos: ${profile.public_repos}</p>
    <p>Location: ${profile.location || "N/A"}</p>
  `;
}

// Render repos
function renderRepos(repos){
  reposDiv.innerHTML = "<h3>Repositories:</h3>";
  repos.forEach(repo=>{
    const div = document.createElement("div");
    div.classList.add("repo-card");
    div.innerHTML = `
      <a href="${repo.html_url}" target="_blank"><b>${repo.name}</b></a>
      <p>⭐ ${repo.stargazers_count} | 📝 ${repo.language || "N/A"}</p>
    `;
    reposDiv.appendChild(div);
  });
}

// --- Search handler ---
function searchUser(){
  const username = document.getElementById("usernameInput").value.trim();
  if(!username) return alert("Enter a GitHub username");
  fetchProfile(username);
}

// --- Load last searched user from localStorage ---
window.addEventListener("load", ()=>{
  const lastUser = localStorage.getItem("lastUser");
  if(lastUser){
    document.getElementById("usernameInput").value = lastUser;
    fetchProfile(lastUser);
  }
});