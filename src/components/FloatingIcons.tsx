import { useEffect, useState } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim"; // Versão leve da lib
import { asset } from "../lib/asset";

export function FloatingIcons() {
    const [init, setInit] = useState(false);

    useEffect(() => {
        initParticlesEngine(async (engine) => {
            await loadSlim(engine);
        }).then(() => {
            setInit(true);
        });
    }, []);

    if (!init) return null;

    return (
        <Particles
            id="tsparticles"
            options={{
                fullScreen: { enable: false }, // Para ficar dentro de uma section específica
                fpsLimit: 60,
                particles: {
                    number: {
                        value: 15, // Quantidade de ícones flutuando
                        density: { enable: true, width: 800, height: 800 },
                    },
                    shape: {
                        type: "image", // Define que a partícula é uma imagem
                        options: {
                            image: [
                                // Frontend
                                { src: asset("icons/skills/react.svg"),                      width: 100, height: 100 },
                                { src: asset("icons/skills/javascript.svg"),             width: 100, height: 100 },
                                { src: asset("icons/skills/typescript.svg"),             width: 100, height: 100 },
                                { src: asset("icons/skills/html5.svg"),                       width: 100, height: 100 },
                                { src: asset("icons/skills/css3.svg"),                         width: 100, height: 100 },
                                { src: asset("icons/skills/jquery.svg"),                     width: 100, height: 100 },
                                { src: asset("icons/skills/expo.svg"),                         width: 100, height: 100 },

                                // Backend & Data
                                { src: asset("icons/skills/csharp.svg"),                     width: 100, height: 100 },
                                { src: asset("icons/skills/dotnetcore.svg"),             width: 100, height: 100 },
                                { src: asset("icons/skills/postgresql.svg"),             width: 100, height: 100 },
                                { src: asset("icons/skills/elasticsearch.svg"),       width: 100, height: 100 },
                                { src: asset("icons/skills/rabbitmq.svg"),                 width: 100, height: 100 },
                                { src: asset("icons/skills/microsoftsqlserver.svg"), width: 100, height: 100 },

                                // Tools
                                { src: asset("icons/skills/git.svg"),                          width: 100, height: 100 },
                                { src: asset("icons/skills/github.svg"),                    width: 100, height: 100 },
                                { src: asset("icons/skills/docker.svg"),                    width: 100, height: 100 },
                                { src: asset("icons/skills/vscode.svg"),                    width: 100, height: 100 },
                                { src: asset("icons/skills/postman.svg"),                  width: 100, height: 100 },
                            ],
                        },
                    },
                    opacity: {
                        value: 0.15, // Deixa bem discreto no fundo
                    },
                    size: {
                        value: { min: 20, max: 40 }, // Tamanho aleatório para dar profundidade
                    },
                    move: {
                        enable: true,
                        speed: 1, // Velocidade lenta para ser elegante
                        direction: "none",
                        random: true,
                        straight: false,
                        outModes: { default: "out" }, // Quando sai da tela, volta do outro lado
                    },
                    rotate: {
                        value: { min: 0, max: 360 },
                        animation: { enable: true, speed: 2 }, // Ícones giram lentamente
                    },
                },
                interactivity: {
                    events: {
                        onHover: { enable: true, mode: "bubble" }, // Reage ao mouse crescendo
                    },
                    modes: {
                        bubble: { size: 60, distance: 200, duration: 2, opacity: 0.5 },
                    },
                },
                retina_detect: true,
            }}
            className="absolute inset-0 z-0 pointer-events-none"
        />
    );
}