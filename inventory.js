const INVENTORY_SIZE = 36, MAX_STACK = 64;
const inventory = new Array(INVENTORY_SIZE).fill(null);
inventory.splice(0, 3, { id: 'axe', count: 1 }, { id: 'pickaxe', count: 1 }, { id: 'katana', count: 1 });

let helmetSlot = null;
let isInventoryOpen = false, isCraftingOpen = false, selectedHotbarSlot = 0, cursorItem = null;

function getEquippedType() {
  const item = inventory.at(selectedHotbarSlot);
  return item ? item.id : 'fists';
}

function addItemToInventory(id, amount) {
  let rem = amount;
  if (ITEM_DEFS[id].stackable) {
    for (let i = 0; i < INVENTORY_SIZE; i++) {
      const slot = inventory.at(i);
      if (slot && slot.id === id && slot.count < MAX_STACK) {
        const add = Math.min(MAX_STACK - slot.count, rem);
        slot.count += add; rem -= add;
        if (rem <= 0) return true;
      }
    }
  }
  for (let i = 0; i < INVENTORY_SIZE; i++) {
    if (!inventory.at(i)) {
      const add = ITEM_DEFS[id].stackable ? Math.min(MAX_STACK, rem) : 1;
      inventory.splice(i, 1, { id: id, count: add }); rem -= add;
      if (rem <= 0) return true;
    }
  }
  return rem === 0;
}

function consumeItem(id, amount) {
  let total = 0;
  for (let i = 0; i < INVENTORY_SIZE; i++) {
    const slot = inventory.at(i);
    if (slot && slot.id === id) total += slot.count;
  }
  if (total < amount) return false;
  let rem = amount;
  for (let i = INVENTORY_SIZE - 1; i >= 0; i--) {
    const slot = inventory.at(i);
    if (slot && slot.id === id) {
      const take = Math.min(slot.count, rem);
      slot.count -= take; rem -= take;
      if (slot.count <= 0) inventory.splice(i, 1, null);
      if (rem <= 0) break;
    }
  }
  return true;
}

function syncHelmetFromSlot() {
  player.helmet = (helmetSlot && ITEM_DEFS[helmetSlot.id] && ITEM_DEFS[helmetSlot.id].isHelmet) ? helmetSlot.id : 'none';
}

function toggleEquipShieldFromSlot(idx) {
  const it = inventory.at(idx);
  if (it && it.id === 'shield' && !player.equippedShield) {
    player.equippedShield = true;
    it.count--;
    if (it.count <= 0) inventory[idx] = null;
    if (typeof renderInventoryUI === 'function') renderInventoryUI();
    effects.push({ x: player.x, y: player.y - 38, text: '🛡️ Escudo equipado en mano izquierda', color: '#00e5ff', life: 32 });
    return true;
  }
  return false;
}
function unequipShieldToInventory() {
  if (!player.equippedShield) return;
  player.equippedShield = false;
  addItemToInventory('shield', 1);
  if (typeof renderInventoryUI === 'function') renderInventoryUI();
  effects.push({ x: player.x, y: player.y - 38, text: '🛡️ Escudo guardado', color: '#cfd8dc', life: 28 });
}
