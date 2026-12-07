const searchButton = document.getElementById("searchButton");
const proMatchesButton = document.getElementById("proMatchesButton");
const playerNameInput = document.getElementById("playerNameInput");
const resultsBlock = document.getElementById("results");
const proMatchesBlock = document.getElementById("proMatches");
const loadingText = document.getElementById("loading");
const errorText = document.getElementById("error");
const modalOverlay = document.getElementById("modal");
const modalContent = document.getElementById("modalContent");
const modalCloseButton = document.getElementById("modalClose");

const rankNames = [
    "Нет ранга",
    "Herald",
    "Guardian",
    "Crusader",
    "Archon",
    "Legend",
    "Ancient",
    "Divine",
    "Immortal"
];

const heroes = {};

fetch("https://api.opendota.com/api/heroes")
    .then(function (response) {
        return response.json();
    })
    .then(function (data) {
        for (let i = 0; i < data.length; i++) {
            const hero = data[i];
            heroes[hero.id] = {
                name: hero.localized_name,
                icon: "https://api.opendota.com" + hero.icon
            };
        }
        console.log("Героев загружено:", Object.keys(heroes).length);
    })
    .catch(function (error) {
        console.log("Не удалось загрузить героев", error);
    });

searchButton.addEventListener("click", function () {
    handleSearch();
});

playerNameInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        handleSearch();
    }
});

function handleSearch() {
    const name = playerNameInput.value.trim();

    if (name === "") {
        errorText.textContent = "Введите имя игрока";
        return;
    }

    errorText.textContent = "";
    resultsBlock.replaceChildren();
    proMatchesBlock.replaceChildren();
    loadingText.style.display = "block";
    searchButton.disabled = true;

    const url = "https://api.opendota.com/api/search?q=" + encodeURIComponent(name) + "&limit=10";

    fetch(url)
        .then(function (response) {
            if (!response.ok) {
                throw new Error("Ошибка сервера");
            }
            return response.json();
        })
        .then(function (data) {
            loadingText.style.display = "none";
            searchButton.disabled = false;

            if (!Array.isArray(data)) {
                errorText.textContent = "Ошибка";
                return;
            }

            if (data.length === 0) {
                showEmptyMessage(resultsBlock, "Ничего не найдено");
                return;
            }

            renderPlayers(data, resultsBlock);
        })
        .catch(function (error) {
            loadingText.style.display = "none";
            searchButton.disabled = false;
            errorText.textContent = "Ошибка при поиске";
            console.log(error);
        });
}

function renderPlayers(players, container) {
    for (let i = 0; i < players.length; i++) {
        const player = players[i];
        const card = createPlayerCard(player);
        container.appendChild(card);
    }
}

function createPlayerCard(player) {
    const card = document.createElement("div");
    card.className = "player";

    const avatar = document.createElement("img");
    avatar.src = player.avatarfull;
    avatar.onerror = function () {
        this.src = "https://via.placeholder.com/50";
    };

    const info = document.createElement("div");

    const nickname = document.createElement("h3");
    nickname.textContent = player.personaname || "Скрытый игрок";

    const idText = document.createElement("p");
    idText.textContent = "ID: " + player.account_id;

    info.appendChild(nickname);
    info.appendChild(idText);

    card.appendChild(avatar);
    card.appendChild(info);

    card.addEventListener("click", function () {
        openPlayerModal(player.account_id);
    });

    return card;
}

proMatchesButton.addEventListener("click", function () {
    handleProMatches();
});

function handleProMatches() {
    resultsBlock.replaceChildren();
    proMatchesBlock.replaceChildren();
    errorText.textContent = "";
    loadingText.style.display = "block";
    proMatchesButton.disabled = true;

    fetch("https://api.opendota.com/api/proMatches?limit=10")
        .then(function (response) {
            return response.json();
        })
        .then(function (matches) {
            loadingText.style.display = "none";
            proMatchesButton.disabled = false;

            if (!Array.isArray(matches)) {
                errorText.textContent = "Ошибка ответа";
                return;
            }

            if (matches.length === 0) {
                showEmptyMessage(proMatchesBlock, "Профессиональные матчи не найдены");
                return;
            }

            renderProMatches(matches, proMatchesBlock);
        })
        .catch(function (error) {
            loadingText.style.display = "none";
            proMatchesButton.disabled = false;
            errorText.textContent = "Ошибка загрузки про-матчей";
            console.log(error);
        });
}

function renderProMatches(matches, container){
    for (let i = 0; i < matches.length; i++) {
        const match = matches[i];
        const card = createProMatchCard(match);
        container.appendChild(card);
    }
}

function createProMatchCard(match) {
    const card = document.createElement("div");
    card.className = "pro-match-item";

    const league = document.createElement("div");
    league.className = "pro-match-league";
    league.textContent = match.league_name || "Unknown League";

    const teams = document.createElement("div");
    teams.className = "pro-match-teams";

    const radiant = document.createElement("span");
    radiant.textContent = match.radiant_name || "Radiant";
    if (match.radiant_win) {
        radiant.classList.add("winner");
    }

    const versus = document.createElement("span");
    versus.className = "vs";
    versus.textContent = "vs";

    const dire = document.createElement("span");
    dire.textContent = match.dire_name || "Dire";
    if (!match.radiant_win) {
        dire.classList.add("winner");
    }

    teams.appendChild(radiant);
    teams.appendChild(versus);
    teams.appendChild(dire);

    const info = document.createElement("div");
    info.className = "pro-match-info";

    const score = document.createElement("span");
    score.className = "score";
    score.textContent = match.radiant_score + " : " + match.dire_score;

    const date = new Date(match.start_time * 1000);
    const dateText = document.createElement("span");
    dateText.textContent = date.toLocaleDateString() + " " +
        date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    info.appendChild(score);
    info.appendChild(dateText);

    card.appendChild(league);
    card.appendChild(teams);
    card.appendChild(info);

    card.addEventListener("click", function () {
        openMatchModal(match.match_id);
    });

    return card;
}

function openPlayerModal(playerId){
    modalOverlay.style.display = "flex";
    modalContent.replaceChildren();

    const loading = document.createElement("p");
    loading.textContent = "Загрузка...";
    modalContent.appendChild(loading);

    const profileUrl = "https://api.opendota.com/api/players/" + playerId;
    const matchesUrl = "https://api.opendota.com/api/players/" + playerId + "/recentMatches";
    const wlUrl = "https://api.opendota.com/api/players/" + playerId + "/wl";
    const heroesUrl = "https://api.opendota.com/api/players/" + playerId + "/heroes";

    Promise.all([
        fetch(profileUrl).then(function (r) { return r.json(); }),
        fetch(matchesUrl).then(function (r) { return r.json(); }),
        fetch(wlUrl).then(function (r) { return r.json(); }),
        fetch(heroesUrl).then(function (r) { return r.json(); })
    ])
        .then(function (responses) {
            const profile = responses[0];
            const matches = responses[1];
            const wl = responses[2];
            const heroStats = responses[3];
            renderPlayerProfile(profile, matches, wl, heroStats);
        })
        .catch(function (error) {
            console.log(error);
            modalContent.replaceChildren();
            const errorMessage = document.createElement("p");
            errorMessage.textContent = "Не удалось загрузить данные игрока";
            modalContent.appendChild(errorMessage);
        });
}

function renderPlayerProfile(profile, matches, wl, heroStats){
    modalContent.replaceChildren();

    const nickname = (profile.profile && profile.profile.personaname) || "Игрок";

    const title = document.createElement("h2");
    title.textContent = nickname;
    modalContent.appendChild(title);

    if (wl && (wl.win > 0 || wl.lose > 0)) {
        renderWinrate(wl);
    }

    renderRank(profile);

    if (Array.isArray(heroStats) && heroStats.length > 0) {
        renderTopHeroes(heroStats);
    }

    renderRecentMatches(matches);
}

function renderWinrate(wl){
    const wins = wl.win || 0;
    const loses = wl.lose || 0;
    const total = wins + loses;
    const winrate = total > 0 ? (wins / total) * 100 : 0;

    let color = "#4caf50";
    if (winrate < 50) {
        color = "#f44336";
    }

    const box = document.createElement("div");
    box.className = "winrate-info";

    const chartDiv = document.createElement("div");
    chartDiv.className = "winrate-chart";
    chartDiv.id = "winrate-chart-" + Date.now();
    box.appendChild(chartDiv);

    const sub = document.createElement("div");
    sub.className = "winrate-sub";
    sub.textContent = "Побед: " + wins + " • Поражений: " + loses + " • Всего: " + total;
    box.appendChild(sub);

    modalContent.appendChild(box);

    renderWinrateChart(chartDiv.id, winrate, color);
}

function renderRank(profile) {
    const rankBox = document.createElement("div");
    rankBox.className = "rank-info";

    const rankTier = profile.rank_tier;

    if (!rankTier) {
        const noRank = document.createElement("div");
        noRank.textContent = "Ранг: не откалиброван";
        rankBox.appendChild(noRank);
        modalContent.appendChild(rankBox);
        return;
    }

    const rankNumber = Math.floor(rankTier / 10);
    const stars = rankTier % 10;
    const rankName = rankNames[rankNumber] || "Неизвестный ранг";

    const rankImage = document.createElement("img");
    rankImage.src = rankName + ".png";
    rankImage.alt = "Ранг";
    rankImage.onerror = function () {
        this.style.display = "none";
    };
    rankBox.appendChild(rankImage);

    const text = document.createElement("div");
    const label = document.createElement("strong");
    label.textContent = "Ранг: ";
    text.appendChild(label);
    text.appendChild(document.createTextNode(rankName + " (" + stars + "★)"));
    rankBox.appendChild(text);

    modalContent.appendChild(rankBox);
}

function renderTopHeroes(heroStats) {
    const filtered = [];
    for (let i = 0; i < heroStats.length; i++) {
        const stat = heroStats[i];
        if (stat.games > 0 && heroes[stat.hero_id]) {
            filtered.push(stat);
        }
    }

    filtered.sort(function (a, b) {
        return b.games - a.games;
    });

    const top = filtered.slice(0, 5);

    if (top.length === 0) {
        return;
    }

    const box = document.createElement("div");
    box.className = "top-heroes-info";

    const title = document.createElement("h3");
    title.textContent = "Топ героев";
    box.appendChild(title);

    const list = document.createElement("div");
    list.className = "top-heroes-list";

    for (let i = 0; i < top.length; i++) {
        const stat = top[i];
        const hero = heroes[stat.hero_id];
        const wins = stat.win || 0;
        const winrate = (wins / stat.games) * 100;

        let color = "#4caf50";
        if (winrate < 50) {
            color = "#f44336";
        }

        const row = document.createElement("div");
        row.className = "top-hero-row";

        const icon = document.createElement("img");
        icon.src = hero.icon;
        icon.onerror = function () {
            this.style.display = "none";
        };
        row.appendChild(icon);

        const name = document.createElement("span");
        name.className = "top-hero-name";
        name.textContent = hero.name;
        row.appendChild(name);

        const games = document.createElement("span");
        games.className = "top-hero-games";
        games.textContent = stat.games + " игр";
        row.appendChild(games);

        const rate = document.createElement("span");
        rate.className = "top-hero-rate";
        rate.style.color = color;
        rate.textContent = winrate.toFixed(1) + "%";
        row.appendChild(rate);

        list.appendChild(row);
    }

    box.appendChild(list);
    modalContent.appendChild(box);
}

function renderRecentMatches(matches) {
    const title = document.createElement("h3");
    title.textContent = "Последние матчи";
    modalContent.appendChild(title);

    const list = document.createElement("div");
    list.className = "match-list";

    if (!matches || matches.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "Матчей не найдено";
        list.appendChild(empty);
        modalContent.appendChild(list);
        return;
    }

    const last = matches.slice(0, 10);

    for (let i = 0; i < last.length; i++) {
        const match = last[i];
        const item = createMatchItem(match);
        list.appendChild(item);
    }

    modalContent.appendChild(list);
}

function createMatchItem(match) {
    const hero = heroes[match.hero_id] || {
        name: "Герой #" + match.hero_id,
        icon: ""
    };

    let win = false;
    if (match.player_slot < 128) {
        win = match.radiant_win;
    } else {
        win = !match.radiant_win;
    }

    const resultClass = win ? "win" : "loss";
    const resultText = win ? "Победа" : "Поражение";

    const details = document.createElement("details");
    details.className = "match-item " + resultClass;

    const summary = document.createElement("summary");

    const heroNameBlock = document.createElement("span");
    heroNameBlock.className = "hero-name";

    if (hero.icon) {
        const heroImage = document.createElement("img");
        heroImage.src = hero.icon;
        heroImage.onerror = function () {
            this.style.display = "none";
        };
        heroNameBlock.appendChild(heroImage);
    }

    const heroNameText = document.createElement("span");
    heroNameText.textContent = hero.name;
    heroNameBlock.appendChild(heroNameText);

    const kda = document.createElement("span");
    kda.className = "kda";
    kda.textContent = match.kills + "/" + match.deaths + "/" + match.assists;

    const result = document.createElement("span");
    result.className = "result " + resultClass;
    result.textContent = resultText;

    summary.appendChild(heroNameBlock);
    summary.appendChild(kda);
    summary.appendChild(result);

    const detailsContent = document.createElement("div");
    detailsContent.className = "match-details";

    details.appendChild(summary);
    details.appendChild(detailsContent);

    details.addEventListener("toggle", function () {
        if (!details.open) {
            return;
        }
        if (detailsContent.dataset.loaded === "true") {
            return;
        }
        detailsContent.dataset.loaded = "true";
        loadMatchDetails(match.match_id, detailsContent, match.player_slot);
    });

    return details;
}

function loadMatchDetails(matchId, container, playerSlot) {
    fetch("https://api.opendota.com/api/matches/" + matchId)
        .then(function (response) {
            if (!response.ok) {
                throw new Error("Ошибка сервера");
            }
            return response.json();
        })
        .then(function (data) {
            container.replaceChildren();
            renderMatchDetails(data, container, playerSlot);
        })
        .catch(function (error) {
            console.log(error);
            container.replaceChildren();
            const errorMessage = document.createElement("p");
            errorMessage.textContent = "Не удалось загрузить детали матча";
            container.appendChild(errorMessage);
        });
}

function renderMatchDetails(data, container, playerSlot) {
    let playerData = null;
    for (let i = 0; i < data.players.length; i++) {
        if (data.players[i].player_slot === playerSlot) {
            playerData = data.players[i];
            break;
        }
    }

    if (!playerData) {
        const errorMessage = document.createElement("p");
        errorMessage.textContent = "Данные игрока не найдены";
        container.appendChild(errorMessage);
        return;
    }

    const rows = [
        { label: "Длительность", value: formatDuration(data.duration) },
        { label: "GPM", value: playerData.gold_per_min },
        { label: "XPM", value: playerData.xp_per_min },
        { label: "Урон по героям", value: playerData.hero_damage },
        { label: "Урон по строениям", value: playerData.tower_damage },
        { label: "Лечение", value: playerData.hero_healing },
        { label: "Last hits / Denies", value: playerData.last_hits + " / " + playerData.denies },
        { label: "Нетворс", value: playerData.net_worth },
        { label: "Уровень", value: playerData.level }
    ];

    for (let i = 0; i < rows.length; i++) {
        const row = document.createElement("div");
        row.className = "match-details-row";

        const label = document.createElement("span");
        label.textContent = rows[i].label;

        const value = document.createElement("span");
        if (rows[i].value !== null && rows[i].value !== undefined) {
            value.textContent = rows[i].value;
        } else {
            value.textContent = "—";
        }

        row.appendChild(label);
        row.appendChild(value);
        container.appendChild(row);
    }

    const itemsWrap = document.createElement("div");
    itemsWrap.className = "match-items-list";

    for (let i = 0; i < 6; i++) {
        const itemId = playerData["item_" + i];
        if (!itemId) {
            continue;
        }
        const itemImage = document.createElement("img");
        itemImage.src = "https://api.opendota.com/apps/dota2/images/items/item_" + itemId + "_lg.png";
        itemImage.onerror = function () {
            this.style.display = "none";
        };
        itemsWrap.appendChild(itemImage);
    }

    if (itemsWrap.children.length > 0) {
        container.appendChild(itemsWrap);
    }
}

function openMatchModal(matchId) {
    modalOverlay.style.display = "flex";
    modalContent.replaceChildren();

    const loading = document.createElement("p");
    loading.textContent = "Загрузка матча...";
    modalContent.appendChild(loading);

    fetch("https://api.opendota.com/api/matches/" + matchId)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            renderMatch(data);
        })
        .catch(function (error) {
            console.log(error);
            modalContent.replaceChildren();
            const errorMessage = document.createElement("p");
            errorMessage.textContent = "Не удалось загрузить матч";
            modalContent.appendChild(errorMessage);
        });
}

function renderMatch(data) {
    modalContent.replaceChildren();

    const title = document.createElement("h2");
    title.textContent = "Матч #" + data.match_id;
    modalContent.appendChild(title);

    const header = createMatchHeader(data);
    modalContent.appendChild(header);

    const radiantPlayers = [];
    const direPlayers = [];

    for (let i = 0; i < data.players.length; i++) {
        const player = data.players[i];
        if (player.player_slot < 128) {
            radiantPlayers.push(player);
        } else {
            direPlayers.push(player);
        }
    }

    const radiantBlock = createTeamBlock(
        "Radiant",
        data.radiant_win,
        data.radiant_score || 0,
        radiantPlayers
    );
    modalContent.appendChild(radiantBlock);

    const direBlock = createTeamBlock(
        "Dire",
        !data.radiant_win,
        data.dire_score || 0,
        direPlayers
    );
    modalContent.appendChild(direBlock);
}

function createMatchHeader(data) {
    const header = document.createElement("div");
    header.className = "match-header";

    const scoreLine = document.createElement("div");
    scoreLine.className = "match-score-line";

    const radiantName = document.createElement("span");
    radiantName.className = "team-name radiant";
    if (data.radiant_win) {
        radiantName.classList.add("winner");
    }
    if (data.radiant_team && data.radiant_team.name) {
        radiantName.textContent = data.radiant_team.name;
    } else {
        radiantName.textContent = "Radiant";
    }

    const score = document.createElement("span");
    score.className = "score";
    score.textContent = (data.radiant_score || 0) + " : " + (data.dire_score || 0);

    const direName = document.createElement("span");
    direName.className = "team-name dire";
    if (!data.radiant_win) {
        direName.classList.add("winner");
    }
    if (data.dire_team && data.dire_team.name) {
        direName.textContent = data.dire_team.name;
    } else {
        direName.textContent = "Dire";
    }

    scoreLine.appendChild(radiantName);
    scoreLine.appendChild(score);
    scoreLine.appendChild(direName);

    const meta = document.createElement("div");
    meta.className = "match-meta";

    let leagueName = "Public match";
    if (data.league && data.league.name) {
        leagueName = data.league.name;
    }

    const date = new Date(data.start_time * 1000);
    meta.textContent = leagueName + " · " + formatDuration(data.duration) + " · " +
        date.toLocaleDateString() + " " +
        date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    header.appendChild(scoreLine);
    header.appendChild(meta);

    return header;
}

function createTeamBlock(teamName, win, score, players) {
    const block = document.createElement("div");
    block.className = "team-block";
    if (win) {
        block.classList.add("won");
    }

    const title = document.createElement("div");
    title.className = "team-block-title";
    if (win) {
        title.classList.add("win");
    }

    let resultText = "Поражение";
    if (win) {
        resultText = "Победа";
    }
    title.textContent = teamName + " · " + resultText + " · " + score;
    block.appendChild(title);

    const playersList = document.createElement("div");
    playersList.className = "team-players";

    for (let i = 0; i < players.length; i++) {
        const row = createMatchPlayerRow(players[i]);
        playersList.appendChild(row);
    }

    block.appendChild(playersList);
    return block;
}

function createMatchPlayerRow(player) {
    const row = document.createElement("div");
    row.className = "player-match-row";

    const hero = heroes[player.hero_id];
    let heroName = "Hero #" + player.hero_id;
    if (hero) {
        heroName = hero.name;
    }

    const info = document.createElement("div");
    info.className = "pm-info";

    const heroBlock = document.createElement("div");
    heroBlock.className = "pm-hero-name";
    heroBlock.textContent = heroName;

    const playerBlock = document.createElement("div");
    playerBlock.className = "pm-player-name";
    playerBlock.textContent = player.personaname || "Anonymous";

    info.appendChild(heroBlock);
    info.appendChild(playerBlock);
    row.appendChild(info);

    row.appendChild(makeStat(player.kills + "/" + player.deaths + "/" + player.assists, "KDA"));
    row.appendChild(makeStat(String(player.gold_per_min || 0), "GPM"));

    let networthText = "—";
    if (player.net_worth) {
        networthText = Math.floor(player.net_worth / 1000) + "k";
    }
    row.appendChild(makeStat(networthText, "NW"));

    if (player.account_id) {
        row.style.cursor = "pointer";
        row.addEventListener("click", function (event) {
            event.stopPropagation();
            openPlayerModal(player.account_id);
        });
    }

    return row;
}

function makeStat(value, label) {
    const stat = document.createElement("div");
    stat.className = "pm-stat";

    const statValue = document.createElement("span");
    statValue.textContent = value;

    const statLabel = document.createElement("small");
    statLabel.textContent = label;

    stat.appendChild(statValue);
    stat.appendChild(statLabel);
    return stat;
}

function showEmptyMessage(container, text) {
    const message = document.createElement("p");
    message.textContent = text;
    container.appendChild(message);
}

function formatDuration(seconds) {
    if (seconds === null || seconds === undefined) {
        return "—";
    }
    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;
    if (rest < 10) {
        return minutes + ":0" + rest;
    }
    return minutes + ":" + rest;
}

function renderWinrateChart(containerId, winrate, color) {
    const root = am5.Root.new(containerId);
    root.setThemes([am5themes_Animated.new(root)]);

    const chart = root.container.children.push(am5radar.RadarChart.new(root, {
        panX: false,
        panY: false,
        wheelX: "none",
        wheelY: "none",
        innerRadius: am5.percent(30),
        startAngle: -90,
        endAngle: 270,
        radius: am5.percent(90)
    }));

    const xRenderer = am5radar.AxisRendererCircular.new(root, {
        minGridDistance: 30,
        visible: false
    });

    const xAxis = chart.xAxes.push(am5xy.ValueAxis.new(root, {
        max: 100,
        min: 0,
        strictMinMax: true,
        renderer: xRenderer
    }));

    const yRenderer = am5radar.AxisRendererRadial.new(root, {
        visible: false
    });

    const yAxis = chart.yAxes.push(am5xy.CategoryAxis.new(root, {
        categoryField: "category",
        renderer: yRenderer
    }));

    yAxis.data.setAll([
        { category: "Winrate" }
    ]);

    const bg = chart.series.push(am5radar.RadarColumnSeries.new(root, {
        name: "Background",
        xAxis: xAxis,
        yAxis: yAxis,
        valueXField: "full",
        categoryYField: "category",
        columnWidth: 1
    }));

    bg.columns.template.setAll({
        fill: am5.color(0x3a3a3a),
        strokeOpacity: 0,
        cornerRadius: 5
    });

    bg.data.setAll([
        { category: "Winrate", full: 100 }
    ]);

    const fg = chart.series.push(am5radar.RadarColumnSeries.new(root, {
        name: "Winrate",
        xAxis: xAxis,
        yAxis: yAxis,
        valueXField: "value",
        categoryYField: "category",
        columnWidth: 1
    }));

    fg.columns.template.setAll({
        fill: am5.color(color),
        strokeOpacity: 0,
        cornerRadius: 5,
        tooltipText: "{value}%"
    });

    fg.data.setAll([
        { category: "Winrate", value: winrate }
    ]);

    chart.plotContainer.children.push(am5Label(root, winrate, color));

    chart.appear(1000, 100);
}

function am5Label(root, winrate, color) {
    return am5.Label.new(root, {
        text: winrate.toFixed(2) + "%",
        fontSize: 28,
        fontWeight: "bold",
        fill: am5.color(color),
        centerX: am5.percent(50),
        centerY: am5.percent(50),
        x: am5.percent(50),
        y: am5.percent(50)
    });
}

modalCloseButton.addEventListener("click", function () {
    closePlayerModal();
});

modalOverlay.addEventListener("click", function (event) {
    if (event.target === modalOverlay) {
        closePlayerModal();
    }
});

function closePlayerModal() {
    modalOverlay.style.display = "none";
    modalContent.replaceChildren();
}

function loadUsers() {
    const raw = localStorage.getItem("users");
    if (!raw) {
        return {};
    }
    try {
        return JSON.parse(raw);
    } catch (error) {
        return {};
    }
}

function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
}

function getCurrentUser() {
    return localStorage.getItem("currentUser") || "";
}

function setCurrentUser(name) {
    if (name) {
        localStorage.setItem("currentUser", name);
    } else {
        localStorage.removeItem("currentUser");
    }
}

const singInButton = document.createElement("button");
singInButton.classList.add("singInButton");
singInButton.textContent = "Sing in";
document.body.append(singInButton);

const logInButton = document.createElement("button");
logInButton.classList.add("logInButton");
logInButton.textContent = "Log in";
document.body.append(logInButton);

const signInModal = createAuthModal("Регистрация", "Зарегистрироваться");
const logInModal = createAuthModal("Вход", "Войти");

function createAuthModal(titleText, submitText) {
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.style.display = "none";

    const windowEl = document.createElement("div");
    windowEl.className = "modal-window auth-window";

    const closeButton = document.createElement("span");
    closeButton.className = "modal-close";
    closeButton.textContent = "×";

    const title = document.createElement("h2");
    title.textContent = titleText;

    const nameLabel = document.createElement("p");
    nameLabel.textContent = "Введите ник";
    nameLabel.classList.add("singInText");

    const nameInput = document.createElement("input");
    nameInput.classList.add("singInInput");
    nameInput.type = "text";
    nameInput.placeholder = "Ник";

    const passLabel = document.createElement("p");
    passLabel.textContent = "Введите пароль";
    passLabel.classList.add("singInText");

    const passInput = document.createElement("input");
    passInput.classList.add("singInInput");
    passInput.type = "password";
    passInput.placeholder = "Пароль";

    const submit = document.createElement("button");
    submit.classList.add("auth-button");
    submit.textContent = submitText;

    const message = document.createElement("p");
    message.classList.add("auth-message");

    windowEl.appendChild(closeButton);
    windowEl.appendChild(title);
    windowEl.appendChild(nameLabel);
    windowEl.appendChild(nameInput);
    windowEl.appendChild(passLabel);
    windowEl.appendChild(passInput);
    windowEl.appendChild(submit);
    windowEl.appendChild(message);
    overlay.appendChild(windowEl);
    document.body.appendChild(overlay);

    closeButton.addEventListener("click", function () {
        overlay.style.display = "none";
    });

    overlay.addEventListener("click", function (event) {
        if (event.target === overlay) {
            overlay.style.display = "none";
        }
    });

    return {
        root: overlay,
        nameInput: nameInput,
        passInput: passInput,
        submitButton: submit,
        messageText: message
    };
}

signInModal.submitButton.addEventListener("click", function () {
    const name = signInModal.nameInput.value.trim();
    const pass = signInModal.passInput.value;

    if (name === "" || pass === "") {
        signInModal.messageText.textContent = "Заполните все поля";
        return;
    }

    const users = loadUsers();

    if (users[name] !== undefined) {
        signInModal.messageText.textContent = "Такой пользователь уже существует";
        return;
    }

    users[name] = pass;
    saveUsers(users);
    setCurrentUser(name);

    signInModal.messageText.textContent = "Регистрация успешна";

    setTimeout(function () {
        signInModal.root.style.display = "none";
        updateAuthButtons();
    }, 700);
});

signInModal.passInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        signInModal.submitButton.click();
    }
});

logInModal.submitButton.addEventListener("click", function () {
    const name = logInModal.nameInput.value.trim();
    const pass = logInModal.passInput.value;

    if (name === "" || pass === "") {
        logInModal.messageText.textContent = "Заполните все поля";
        return;
    }

    const users = loadUsers();

    if (users[name] === undefined) {
        logInModal.messageText.textContent = "Пользователь не найден";
        return;
    }

    if (users[name] !== pass) {
        logInModal.messageText.textContent = "Неверный пароль";
        return;
    }

    setCurrentUser(name);
    logInModal.messageText.textContent = "Вход выполнен";

    setTimeout(function () {
        logInModal.root.style.display = "none";
        updateAuthButtons();
    }, 700);
});

logInModal.passInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        logInModal.submitButton.click();
    }
});

singInButton.addEventListener("click", function () {
    if (getCurrentUser()) {
        return;
    }
    signInModal.nameInput.value = "";
    signInModal.passInput.value = "";
    signInModal.messageText.textContent = "";
    signInModal.root.style.display = "flex";
});

logInButton.addEventListener("click", function () {
    if (getCurrentUser()) {
        setCurrentUser(null);
        updateAuthButtons();
        return;
    }
    logInModal.nameInput.value = "";
    logInModal.passInput.value = "";
    logInModal.messageText.textContent = "";
    logInModal.root.style.display = "flex";
});

function updateAuthButtons() {
    const user = getCurrentUser();

    if (user) {
        singInButton.textContent = user;
        singInButton.style.width = "auto";
        singInButton.style.minWidth = "90px";
        singInButton.style.padding = "0 12px";

        logInButton.textContent = "Log out";
        logInButton.style.right = (15 + singInButton.offsetWidth + 10) + "px";
    } else {
        singInButton.textContent = "Sign in";
        singInButton.style.width = "90px";
        singInButton.style.minWidth = "";
        singInButton.style.padding = "";

        logInButton.textContent = "Log in";
        logInButton.style.right = "115px";
    }
}

updateAuthButtons();

document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") {
        return;
    }
    if (modalOverlay.style.display === "flex") {
        closePlayerModal();
        return;
    }
    if (signInModal.root.style.display === "flex") {
        signInModal.root.style.display = "none";
    }
    if (logInModal.root.style.display === "flex") {
        logInModal.root.style.display = "none";
    }
});
