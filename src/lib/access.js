// Hak akses pengguna, diatur admin di menu Hak Akses. Penjagaan sebenarnya ada di server.
export const can = (user, ...keys) => keys.some((key) => user.access?.includes(key))
