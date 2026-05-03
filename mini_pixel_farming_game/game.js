const GameState = {
    gold: 100,
    seeds: 5,
    water: 10,
    currentTool: 'hoe',
    farm: []
};

const PlotState = {
    EMPTY: 'empty',
    HOED: 'hoed',
    SEEDED: 'seeded',
    WATERED: 'watered',
    GROWING: 'growing',
    READY: 'ready'
};

const GrowthStage = {
    STAGE_1: { name: '种子', icon: '🌱', duration: 5000 },
    STAGE_2: { name: '幼苗', icon: '🌿', duration: 5000 },
    STAGE_3: { name: '生长中', icon: '🌾', duration: 5000 },
    STAGE_4: { name: '成熟', icon: '🌻', duration: 0 }
};

function initFarm() {
    const farmContainer = document.getElementById('farm');
    farmContainer.innerHTML = '';

    GameState.farm = [];

    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            const plotData = {
                id: row * 4 + col,
                row: row,
                col: col,
                state: PlotState.EMPTY,
                growthStage: 0,
                growthTimer: null
            };

            GameState.farm.push(plotData);
            createPlotElement(plotData);
        }
    }
}

function createPlotElement(plotData) {
    const farmContainer = document.getElementById('farm');
    const plot = document.createElement('div');
    plot.className = 'plot';
    plot.id = `plot-${plotData.id}`;
    plot.dataset.id = plotData.id;
    
    plot.addEventListener('click', () => handlePlotClick(plotData.id));
    farmContainer.appendChild(plot);
    
    updatePlotDisplay(plotData);
}

function updatePlotDisplay(plotData) {
    const plot = document.getElementById(`plot-${plotData.id}`);
    if (!plot) {
        console.error(`Plot element not found: plot-${plotData.id}`);
        return;
    }

    plot.className = 'plot';
    plot.innerHTML = '';

    console.log(`Updating plot ${plotData.id} to state: ${plotData.state}`);

    switch (plotData.state) {
        case PlotState.EMPTY:
            plot.innerHTML = '🏜️';
            break;
        case PlotState.HOED:
            plot.classList.add('hoed');
            plot.innerHTML = '🟫';
            break;
        case PlotState.SEEDED:
            plot.classList.add('seeded');
            plot.innerHTML = '🌱';
            break;
        case PlotState.WATERED:
            plot.classList.add('watered');
            plot.innerHTML = '💧';
            break;
        case PlotState.GROWING:
            plot.classList.add('growing');
            const stage = Object.values(GrowthStage)[plotData.growthStage];
            plot.innerHTML = stage.icon;
            addGrowthStageIndicator(plot, plotData.growthStage + 1, 4);
            break;
        case PlotState.READY:
            plot.classList.add('ready');
            plot.innerHTML = '🌻';
            addGrowthStageIndicator(plot, 4, 4);
            break;
    }
}

function addGrowthStageIndicator(plot, current, total) {
    const indicator = document.createElement('div');
    indicator.className = 'growth-stage';
    indicator.textContent = `${current}/${total}`;
    plot.appendChild(indicator);
}

function handlePlotClick(plotId) {
    const plotData = GameState.farm[plotId];
    
    switch (GameState.currentTool) {
        case 'hoe':
            useHoe(plotData);
            break;
        case 'seed':
            useSeed(plotData);
            break;
        case 'water':
            useWater(plotData);
            break;
        case 'harvest':
            useHarvest(plotData);
            break;
    }
}

function useHoe(plotData) {
    if (plotData.state === PlotState.EMPTY) {
        plotData.state = PlotState.HOED;
        updatePlotDisplay(plotData);
        showMessage('土地翻好了！');
    } else if (plotData.state === PlotState.HOED) {
        showMessage('这块地已经翻好了！');
    } else {
        showMessage('这块地已经有作物了！');
    }
}

function useSeed(plotData) {
    if (plotData.state === PlotState.HOED) {
        if (GameState.seeds > 0) {
            GameState.seeds--;
            plotData.state = PlotState.SEEDED;
            plotData.growthStage = 0;
            updatePlotDisplay(plotData);
            updateUI();
            showMessage('种子已种下！');
        } else {
            showMessage('种子不够了！去商店购买一些吧。');
        }
    } else if (plotData.state === PlotState.SEEDED || plotData.state === PlotState.WATERED || 
               plotData.state === PlotState.GROWING || plotData.state === PlotState.READY) {
        showMessage('这块地已经有作物了！');
    } else {
        showMessage('这块地还没有翻！先用锄头翻地。');
    }
}

function useWater(plotData) {
    if (plotData.state === PlotState.SEEDED) {
        if (GameState.water > 0) {
            GameState.water--;
            plotData.state = PlotState.WATERED;
            updatePlotDisplay(plotData);
            updateUI();
            showMessage('浇水完成！作物开始生长。');
            
            setTimeout(() => {
                startGrowth(plotData);
            }, 1000);
        } else {
            showMessage('水不够了！去商店购买一些吧。');
        }
    } else if (plotData.state === PlotState.WATERED || plotData.state === PlotState.GROWING) {
        showMessage('这块地已经浇过水了！');
    } else if (plotData.state === PlotState.READY) {
        showMessage('作物已经成熟了，不需要浇水了！');
    } else {
        showMessage('这块地还没有播种！');
    }
}

function useHarvest(plotData) {
    if (plotData.state === PlotState.READY) {
        const goldEarned = 50;
        GameState.gold += goldEarned;
        plotData.state = PlotState.EMPTY;
        plotData.growthStage = 0;
        
        if (plotData.growthTimer) {
            clearTimeout(plotData.growthTimer);
            plotData.growthTimer = null;
        }
        
        updatePlotDisplay(plotData);
        updateUI();
        showMessage(`收获成功！获得 ${goldEarned} 金币！`);
    } else if (plotData.state === PlotState.EMPTY) {
        showMessage('这块地是空的！');
    } else {
        showMessage('作物还没有成熟！');
    }
}

function startGrowth(plotData) {
    plotData.state = PlotState.GROWING;
    plotData.growthStage = 0;
    updatePlotDisplay(plotData);
    showMessage('作物开始生长了！');
    
    growStage(plotData);
}

function growStage(plotData) {
    const stages = Object.values(GrowthStage);
    const currentStage = plotData.growthStage;
    
    if (currentStage >= stages.length - 1) {
        plotData.state = PlotState.READY;
        updatePlotDisplay(plotData);
        showMessage('作物成熟了！快来收获吧！');
        return;
    }
    
    const stageDuration = stages[currentStage].duration;
    
    plotData.growthTimer = setTimeout(() => {
        plotData.growthStage++;
        updatePlotDisplay(plotData);
        growStage(plotData);
    }, stageDuration);
}

function updateUI() {
    document.getElementById('gold').textContent = GameState.gold;
    document.getElementById('seeds').textContent = GameState.seeds;
    document.getElementById('water').textContent = GameState.water;
}

function setTool(toolName) {
    GameState.currentTool = toolName;
    
    document.querySelectorAll('.tool-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    const activeBtn = document.querySelector(`[data-tool="${toolName}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
}

function buySeed() {
    const seedPrice = 20;
    if (GameState.gold >= seedPrice) {
        GameState.gold -= seedPrice;
        GameState.seeds++;
        updateUI();
        showMessage(`购买成功！获得 1 个种子，花费 ${seedPrice} 金币。`);
    } else {
        showMessage('金币不够！');
    }
}

function buyWater() {
    const waterPrice = 10;
    if (GameState.gold >= waterPrice) {
        GameState.gold -= waterPrice;
        GameState.water++;
        updateUI();
        showMessage(`购买成功！获得 1 个水，花费 ${waterPrice} 金币。`);
    } else {
        showMessage('金币不够！');
    }
}

function showMessage(message) {
    const messageElement = document.getElementById('message');
    messageElement.textContent = message;
    messageElement.classList.add('show');
    
    setTimeout(() => {
        messageElement.classList.remove('show');
    }, 3000);
}

function initGame() {
    initFarm();
    updateUI();
    
    document.querySelectorAll('.tool-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tool = btn.dataset.tool;
            setTool(tool);
        });
    });
    
    document.getElementById('buy-seed').addEventListener('click', buySeed);
    document.getElementById('buy-water').addEventListener('click', buyWater);
    
    showMessage('欢迎来到像素农场！选择工具开始你的农场之旅吧！');
}

document.addEventListener('DOMContentLoaded', initGame);
