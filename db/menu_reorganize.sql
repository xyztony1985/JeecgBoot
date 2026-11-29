-- ========================================
-- 菜单整理 SQL
-- 1. 新建"后台管理"顶级菜单 (sort=90)
-- 2. 新建"示例菜单"顶级菜单
-- 3. 调整菜单层级与排序
-- ========================================

-- =====================
-- 一、新建顶级菜单
-- =====================

-- 1. 新建"后台管理"顶级菜单
INSERT INTO sys_permission (
    id, parent_id, name, url, component,
    is_route, component_name, redirect, menu_type,
    perms, perms_type, sort_no, always_show, icon,
    is_leaf, keep_alive, hidden, hide_tab,
    description, create_by, create_time, update_by, update_time,
    del_flag, rule_flag, status, internal_or_external
) VALUES (
    'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6', '', '后台管理', '/backend', 'layouts/default/index',
    1, NULL, NULL, 0,
    NULL, '1', 90.00, 1, 'ant-design:setting-filled',
    0, 0, 0, 0,
    '后台管理系统', 'admin', NOW(), 'admin', NOW(),
    0, 0, NULL, 0
);

-- 2. 新建"示例菜单"顶级菜单
INSERT INTO sys_permission (
    id, parent_id, name, url, component,
    is_route, component_name, redirect, menu_type,
    perms, perms_type, sort_no, always_show, icon,
    is_leaf, keep_alive, hidden, hide_tab,
    description, create_by, create_time, update_by, update_time,
    del_flag, rule_flag, status, internal_or_external
) VALUES (
    'b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7', '', '示例', '/example', 'layouts/default/index',
    1, NULL, NULL, 0,
    NULL, '1', 80.00, 1, 'ant-design:appstore-outlined',
    0, 0, 0, 0,
    '示例菜单', 'admin', NOW(), 'admin', NOW(),
    0, 0, NULL, 0
);

-- =====================
-- 二、后台管理 → 子菜单
-- =====================

-- 3. 系统管理 → 后台管理下级，排序10
UPDATE sys_permission
SET parent_id = 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6',
    menu_type = 1,
    sort_no = 10.00,
    update_by = 'admin',
    update_time = NOW()
WHERE id = 'd7d6e2e4e2934f2c9385a623fd98c6f3'
  AND del_flag = 0;

-- 4. 系统监控 → 后台管理下级，排序20
UPDATE sys_permission
SET parent_id = 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6',
    menu_type = 1,
    sort_no = 20.00,
    update_by = 'admin',
    update_time = NOW()
WHERE id = '1439398677984878593'
  AND del_flag = 0;

-- 5. AI应用平台 → 后台管理下级，排序30
UPDATE sys_permission
SET parent_id = 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6',
    menu_type = 1,
    sort_no = 30.00,
    update_by = 'admin',
    update_time = NOW()
WHERE id = '1892553163993931777'
  AND del_flag = 0;

-- 6. 低代码开发 → 后台管理下级，排序40
UPDATE sys_permission
SET parent_id = 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6',
    menu_type = 1,
    sort_no = 40.00,
    update_by = 'admin',
    update_time = NOW()
WHERE id = '1455100420297859074'
  AND del_flag = 0;

-- 7. 我的租户 → 后台管理下级，排序50
UPDATE sys_permission
SET parent_id = 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6',
    menu_type = 1,
    sort_no = 50.00,
    update_by = 'admin',
    update_time = NOW()
WHERE id = '1674708136602542082'
  AND del_flag = 0;

-- 8. 消息中心 → 后台管理下级，排序60
UPDATE sys_permission
SET parent_id = 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6',
    menu_type = 1,
    sort_no = 60.00,
    update_by = 'admin',
    update_time = NOW()
WHERE id = '1443390062919208961'
  AND del_flag = 0;

-- 9. 关于 → 后台管理下级，排序500
UPDATE sys_permission
SET parent_id = 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6',
    menu_type = 1,
    sort_no = 500.00,
    update_by = 'admin',
    update_time = NOW()
WHERE id = '1438108225451974658'
  AND del_flag = 0;

-- =====================
-- 三、示例菜单 → 子菜单
-- =====================

-- 9. 组件示例 → 示例菜单下级，排序10
UPDATE sys_permission
SET parent_id = 'b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7',
    menu_type = 1,
    sort_no = 10.00,
    update_by = 'admin',
    update_time = NOW()
WHERE id = '1438108196993622018'
  AND del_flag = 0;

-- 10. 导航示例 → 示例菜单下级，排序20
UPDATE sys_permission
SET parent_id = 'b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7',
    menu_type = 1,
    sort_no = 20.00,
    update_by = 'admin',
    update_time = NOW()
WHERE id = '1438108187455774722'
  AND del_flag = 0;

-- 11. 统计报表 → 示例菜单下级，排序30
UPDATE sys_permission
SET parent_id = 'b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7',
    menu_type = 1,
    sort_no = 30.00,
    update_by = 'admin',
    update_time = NOW()
WHERE id = '1447763172274495489'
  AND del_flag = 0;

-- =====================
-- 四、我的租户 → 子菜单
-- =====================

-- 12. 多租户管理 → 我的租户下级，排序10
UPDATE sys_permission
SET parent_id = '1674708136602542082',
    menu_type = 1,
    sort_no = 10.00,
    update_by = 'admin',
    update_time = NOW()
WHERE id = '1280350452934307841'
  AND del_flag = 0;

-- 13. 租户默认套餐 → 我的租户下级，排序20
UPDATE sys_permission
SET parent_id = '1674708136602542082',
    menu_type = 1,
    sort_no = 20.00,
    update_by = 'admin',
    update_time = NOW()
WHERE id = '1668174661456171010'
  AND del_flag = 0;

-- ========================================
-- 验证查询（执行后取消注释运行）
-- ========================================
-- SELECT p.name AS '父菜单', c.name AS '子菜单', c.menu_type, c.sort_no, c.url
-- FROM sys_permission c
-- JOIN sys_permission p ON c.parent_id = p.id
-- WHERE p.id IN ('a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6', 'b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7', '1674708136602542082')
--   AND c.del_flag = 0
-- ORDER BY p.sort_no, c.sort_no;
