export function setShareLink(name, source = "list", date) {
  const link = new URL("https://nachibutton.yuunium.jp/share/");
  link.searchParams.set("sound", name);
  if (date) link.searchParams.set("date", date);

  const messages = {
    list: `「${name}」を聴きました！\n\n#なちぼたん`,
    today: `今日のなちぼたんは「${name}」でした！\n\n#今日のなちぼたん #なちぼたん`,
    gacha: `「${name}」を引きました！\n\n#なちぼたんガチャ #なちぼたん`,
  };
  const tweet = new URL("https://twitter.com/intent/tweet");
  tweet.searchParams.set("text", `${messages[source]}\n${link.href}`);
  const share = document.getElementById("share");
  share.href = tweet.href;
  share.hidden = false;
}
