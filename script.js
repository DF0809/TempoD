
const API_KEY = "7a540c4cc22182c0a3f02100cd77ca2e";


// PESQUISAR CIDADE
async function pesquisarCidade() {

    const cidade = document.getElementById("cidade").value.trim();
    const mensagem = document.getElementById("mensagem");

    if (cidade === "") {
        mensagem.innerText = "Escreve o nome de uma cidade!";
        return;
    }

    mensagem.innerText = "A carregar informações...";

    try {

        // TEMPO ATUAL
        const respostaAtual = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cidade)}&appid=${API_KEY}&units=metric&lang=pt`
        );

        if (!respostaAtual.ok) {
            const erro = await respostaAtual.json();
            throw new Error(erro.message || "Erro ao pesquisar cidade.");
        }

        const dadosAtual = await respostaAtual.json();

        document.getElementById("nomeCidade").innerText =
            dadosAtual.name + ", " + dadosAtual.sys.country;

        mostrarTempoAtual(dadosAtual);


        // PREVISÃO DOS 5 DIAS
        const respostaPrevisao = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(cidade)}&appid=${API_KEY}&units=metric&lang=pt`
        );

        if (!respostaPrevisao.ok) {
            throw new Error("Não foi possível obter a previsão.");
        }

        const dadosPrevisao = await respostaPrevisao.json();

        mostrarPrevisao(dadosPrevisao);


        // IMAGENS DA CIDADE
        await buscarImagens(dadosAtual.name);

        mensagem.innerText = "";

    } catch (erro) {

        mensagem.innerText = "Erro: " + erro.message;

        console.log(erro);

    }
}


// MOSTRAR TEMPO ATUAL
function mostrarTempoAtual(dados) {

    const temperatura = Math.round(dados.main.temp);
    const sensacao = Math.round(dados.main.feels_like);
    const descricao = dados.weather[0].description;
    const humidade = dados.main.humidity;
    const icone = dados.weather[0].icon;

    document.getElementById("tempoAtual").innerHTML = `

        <h3>🌤️ Meteorologia atual</h3>

        <img src="https://openweathermap.org/img/wn/${icone}@2x.png"
             alt="Estado do tempo">

        <div class="temperatura">${temperatura}°C</div>

        <h5>${descricao}</h5>

        <p>🌡️ Sensação térmica: ${sensacao}°C</p>

        <p>💧 Humidade: ${humidade}%</p>

    `;

}


// MOSTRAR PREVISÃO DOS 5 DIAS
function mostrarPrevisao(dados) {

    const previsao = document.getElementById("previsao");

    previsao.innerHTML = "";

    const dias = {};

    // AGRUPAR PREVISÕES POR DIA
    dados.list.forEach(item => {

        const data = new Date(
            (item.dt + dados.city.timezone) * 1000
        );

        const dia = data.toISOString().split("T")[0];

        if (!dias[dia]) {
            dias[dia] = [];
        }

        dias[dia].push(item);

    });


    const datas = Object.keys(dias).slice(0, 5);

    datas.forEach(dia => {

        const registos = dias[dia];

        // ESCOLHER A PREVISÃO MAIS PRÓXIMA DO MEIO-DIA
        const registo = registos.reduce((melhor, atual) => {

            const horaMelhor = new Date(
                (melhor.dt + dados.city.timezone) * 1000
            ).getUTCHours();

            const horaAtual = new Date(
                (atual.dt + dados.city.timezone) * 1000
            ).getUTCHours();

            return Math.abs(horaAtual - 12) <
                   Math.abs(horaMelhor - 12)
                   ? atual : melhor;

        });

        const data = new Date(dia + "T12:00:00");

        const nomeDia = data.toLocaleDateString("pt-PT", {
            weekday: "long",
            day: "numeric",
            month: "short"
        });

        const temperatura = Math.round(registo.main.temp);

        const minima = Math.round(
            Math.min(...registos.map(r => r.main.temp_min))
        );

        const maxima = Math.round(
            Math.max(...registos.map(r => r.main.temp_max))
        );

        const descricao = registo.weather[0].description;

        const icone = registo.weather[0].icon;


        previsao.innerHTML += `

            <div class="dia">

                <h5>${nomeDia}</h5>

                <img src="https://openweathermap.org/img/wn/${icone}@2x.png"
                     alt="${descricao}">

                <h3>${temperatura}°C</h3>

                <p>${descricao}</p>

                <p>Máx: ${maxima}°C</p>

                <p>Mín: ${minima}°C</p>

            </div>

        `;

    });

}


// PROCURAR IMAGENS DA CIDADE
async function buscarImagens(cidade) {

    const url =
        `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(cidade)}&gsrnamespace=6&gsrlimit=3&prop=imageinfo&iiprop=url&iiurlwidth=1000&format=json&origin=*`;

    try {

        const resposta = await fetch(url);

        const dados = await resposta.json();

        const imagens = dados.query
            ? Object.values(dados.query.pages)
            : [];

        const container = document.getElementById("imagens");

        container.innerHTML = "";

        const fotografias = imagens
            .map(imagem => imagem.imageinfo?.[0]?.thumburl)
            .filter(Boolean)
            .slice(0, 3);

        if (fotografias.length === 0) {

            container.innerHTML = `
                <div class="carousel-item active">
                    <img src="https://placehold.co/1000x450?text=Sem+fotografias"
                         class="d-block w-100"
                         alt="Sem fotografias disponíveis">
                </div>
            `;

        } else {

            fotografias.forEach((fotografia, index) => {

                container.innerHTML += `

                    <div class="carousel-item ${index === 0 ? "active" : ""}">

                        <img src="${fotografia}"
                             class="d-block w-100"
                             alt="Fotografia de ${cidade}">

                    </div>

                `;

            });

        }

        // ATUALIZAR CARROSSEL BOOTSTRAP
        const carouselElement =
            document.getElementById("carouselCidade");

        const instancia =
            bootstrap.Carousel.getInstance(carouselElement);

        if (instancia) {
            instancia.dispose();
        }

        new bootstrap.Carousel(carouselElement);

    } catch (erro) {

        console.log("Erro ao carregar imagens:", erro);

    }

}


// PESQUISAR TAMBÉM COM A TECLA ENTER
document.getElementById("cidade").addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        pesquisarCidade();
    }

});
