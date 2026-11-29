import { useEffect, useRef } from 'react';

const HospitalHeroGame = () => {
    const gameContainerRef = useRef(null);

    useEffect(() => {
        if (!window.Phaser) return;

        let player, cursors, score = 0;
        let scoreText, timerText, survivalTime = 0;
        let gameOver = false, gameStarted = false, inCutscene = false;
        let patients = [];
        let currentSpeed = 300;

        const config = {
            type: window.Phaser.AUTO,
            width: 800,
            height: 600,
            parent: gameContainerRef.current,
            physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
            scene: {
                preload() {},
                create() {
                    const scene = this;
                    scene.add.rectangle(400, 300, 800, 600, 0xecf0f1);

                    // Rysowanie siatki
                    let graphics = scene.add.graphics();
                    graphics.lineStyle(1, 0xdcdde1, 0.5);
                    for(let i = 0; i < 800; i += 40) { graphics.moveTo(i, 0); graphics.lineTo(i, 600); }
                    for(let j = 0; j < 600; j += 40) { graphics.moveTo(0, j); graphics.lineTo(800, j); }
                    graphics.strokePath();

                    // Gracz
                    player = scene.add.container(400, 300);
                    player.add([
                        scene.add.circle(0, 0, 22, 0x3498db),
                        scene.add.rectangle(0, 0, 6, 26, 0xffffff),
                        scene.add.rectangle(0, 0, 26, 6, 0xffffff)
                    ]);
                    scene.physics.world.enable(player);
                    player.body.setCollideWorldBounds(true);
                    player.setVisible(false);

                    // UI
                    scoreText = scene.add.text(20, 20, 'Wyleczeni: 0', { fontSize: '22px', fill: '#2c3e50', fontStyle: 'bold' }).setVisible(false);
                    timerText = scene.add.text(20, 50, 'Czas: 0s', { fontSize: '18px', fill: '#34495e' }).setVisible(false);

                    cursors = scene.input.keyboard.createCursorKeys();
                    scene.keys = scene.input.keyboard.addKeys('W,S,A,D');

                    // Menu
                    let menuBg = scene.add.rectangle(400, 300, 800, 600, 0x2c3e50, 0.9).setDepth(10);
                    let title = scene.add.text(400, 180, 'HOSPITAL HERO', { fontSize: '64px', fill: '#ecf0f1', fontStyle: 'bold' }).setOrigin(0.5).setDepth(11);
                    let startBtn = scene.add.rectangle(400, 420, 250, 70, 0x711616).setInteractive().setDepth(11);
                    let startText = scene.add.text(400, 420, 'ZACZNIJ DYŻUR', { fontSize: '22px', fill: '#fff', fontStyle: 'bold' }).setOrigin(0.5).setDepth(12);

                    startBtn.on('pointerdown', () => {
                        menuBg.destroy(); title.destroy(); startBtn.destroy(); startText.destroy();
                        inCutscene = true;
                        player.setVisible(true).setPosition(-50, 300);
                        scene.tweens.add({
                            targets: player, x: 400, duration: 1500, ease: 'Power2',
                            onComplete: () => {
                                inCutscene = false;
                                gameStarted = true;
                                scoreText.setVisible(true); timerText.setVisible(true);

                                // Łóżka
                                const bedPos = [{x: 150, y: 150}, {x: 150, y: 300}, {x: 150, y: 450}, {x: 650, y: 150}, {x: 650, y: 300}, {x: 650, y: 450}];
                                bedPos.forEach(pos => {
                                    let bed = scene.add.rectangle(pos.x, pos.y, 100, 60, 0xffffff).setStrokeStyle(2, 0x95a5a6);
                                    let patientSprite = scene.add.circle(pos.x, pos.y, 20, 0x2ecc71);
                                    let barBg = scene.add.rectangle(pos.x, pos.y - 45, 70, 8, 0x34495e).setVisible(false);
                                    let bar = scene.add.rectangle(pos.x - 35, pos.y - 45, 0, 8, 0xe74c3c).setOrigin(0, 0.5).setVisible(false);
                                    patients.push({ sprite: patientSprite, bed: bed, bar: bar, barBg: barBg, isSick: false, timer: 0, maxTime: 5000 });
                                });

                                // Event chorowania
                                scene.time.addEvent({
                                    delay: 3000,
                                    callback: () => {
                                        if (gameOver) return;
                                        let healthy = patients.filter(p => !p.isSick);
                                        if (healthy.length > 0) {
                                            let p = window.Phaser.Utils.Array.GetRandom(healthy);
                                            p.isSick = true; p.timer = 0;
                                            p.sprite.setFillStyle(0xe74c3c); p.barBg.setVisible(true); p.bar.setVisible(true);
                                        }
                                    },
                                    loop: true
                                });
                            }
                        });
                    });
                },
                update(time, delta) {
                    const scene = this;
                    if (gameOver || !gameStarted || inCutscene) return;

                    survivalTime += delta;
                    timerText.setText(`Czas: ${Math.floor(survivalTime/1000)}s`);

                    player.body.setVelocity(0);
                    if (cursors.left.isDown || scene.keys.A.isDown) player.body.setVelocityX(-currentSpeed);
                    else if (cursors.right.isDown || scene.keys.D.isDown) player.body.setVelocityX(currentSpeed);
                    if (cursors.up.isDown || scene.keys.W.isDown) player.body.setVelocityY(-currentSpeed);
                    else if (cursors.down.isDown || scene.keys.S.isDown) player.body.setVelocityY(currentSpeed);

                    patients.forEach(p => {
                        if (p.isSick) {
                            p.timer += delta;
                            p.bar.width = (p.timer / p.maxTime) * 70;
                            if (p.timer >= p.maxTime) {
                                gameOver = true;
                                scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.8).setDepth(20);
                                scene.add.text(400, 300, 'KONIEC DYŻURU\nWynik: ' + score, { fontSize: '40px', fill: '#fff', align: 'center' }).setOrigin(0.5).setDepth(21);
                            }
                            if (window.Phaser.Math.Distance.Between(player.x, player.y, p.bed.x, p.bed.y) < 70) {
                                p.isSick = false; p.sprite.setFillStyle(0x2ecc71); p.barBg.setVisible(false); p.bar.setVisible(false);
                                score++; scoreText.setText('Wyleczeni: ' + score);
                            }
                        }
                    });
                }
            }
        };

        const game = new window.Phaser.Game(config);
        return () => game.destroy(true);
    }, []);

    return (
        <div className="flex flex-col items-center">
            <div ref={gameContainerRef} className="shadow-2xl border-4 border-[#711616] rounded-xl overflow-hidden" />
            <p className="mt-4 text-gray-400 text-xs uppercase tracking-widest italic">Używaj strzałek lub WASD, aby ratować pacjentów</p>
        </div>
    );
};

export default HospitalHeroGame;