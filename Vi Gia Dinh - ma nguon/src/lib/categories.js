export const DEFAULT_CATEGORIES = {
  chi: [
    { name: 'Ăn uống & chợ', icon: 'food' },
    { name: 'Điện nước', icon: 'bolt' },
    { name: 'Internet & điện thoại', icon: 'wifi' },
    { name: 'Đi lại & xăng', icon: 'car' },
    { name: 'Con cái & học hành', icon: 'school' },
    { name: 'Sức khỏe', icon: 'health' },
    { name: 'Nhà cửa', icon: 'home' },
    { name: 'Mua sắm', icon: 'bag' },
    { name: 'Hiếu hỉ & biếu tặng', icon: 'gift' },
    { name: 'Trả nợ & trả góp', icon: 'card' },
    { name: 'Bảo hiểm', icon: 'shield' },
    { name: 'Giải trí', icon: 'ticket' },
    { name: 'Khác', icon: 'box' },
  ],
  thu: [
    { name: 'Lương', icon: 'briefcase' },
    { name: 'Kinh doanh', icon: 'store' },
    { name: 'Thưởng', icon: 'trophy' },
    { name: 'Được cho / biếu', icon: 'envelope' },
    { name: 'Thu nợ', icon: 'swap' },
    { name: 'Khác', icon: 'coin' },
  ],
};

export function categoriesOf(family, type) {
  const custom = (family?.customCategories?.[type] || []).map((name) => ({ name, icon: 'tag', custom: true }));
  const base = DEFAULT_CATEGORIES[type];
  const khac = base[base.length - 1];
  return [...base.slice(0, -1), ...custom, khac];
}

export function iconOf(family, type, name) {
  return categoriesOf(family, type).find((c) => c.name === name)?.icon || (type === 'thu' ? 'coin' : 'box');
}
