export function parseCookies(cookieHeader = "") {
    return Object.fromEntries(
        cookieHeader.split(";").filter(Boolean).map((item) => {
            const [name, ...value] = item.trim().split("=");

            return [
                name,
                decodeURIComponent(value.join("="))
            ];
        })
    );
}