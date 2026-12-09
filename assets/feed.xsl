<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<xsl:output method="html" encoding="UTF-8"/>
<xsl:template match="/">
<html lang="zh-Hant"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title><xsl:value-of select="/rss/channel/title"/> — RSS 訂閱</title>
<style>
body{margin:0;background:#FDFCF8;color:#1B1B18;font-family:"Noto Serif TC",serif;line-height:1.75}
.wrap{max-width:680px;margin:0 auto;padding:36px 20px 60px}
.rule{width:44px;height:2px;background:#B89B5E;margin:0 0 16px}
h1{font-size:28px;margin:0 0 6px}
.sub{color:#403F38;font-size:15px;margin:0 0 8px}
.hint{background:#F7F3EB;border-radius:10px;padding:16px 18px;font-size:14.5px;color:#403F38;margin:22px 0 8px}
.hint code{background:#fff;border:1px solid #E8E2D2;border-radius:6px;padding:2px 8px;font-size:13px;word-break:break-all}
.item{padding:20px 0;border-top:1px solid #E8E2D2}
.item h2{font-size:19px;margin:0 0 4px;line-height:1.5}
.item h2 a{color:#1B1B18;text-decoration:none}
.item h2 a:hover{color:#B89B5E}
.meta{font-size:12.5px;color:#8A8578;font-family:sans-serif}
.desc{font-size:15px;color:#403F38;margin:6px 0 0}
.audio{font-size:13px;font-family:sans-serif}
.audio a{color:#B89B5E}
.foot{margin-top:36px;font-size:13px;color:#8A8578;text-align:center}
.foot a{color:#B89B5E}
</style></head><body><div class="wrap">
<div class="rule"></div>
<h1><xsl:value-of select="/rss/channel/title"/></h1>
<p class="sub"><xsl:value-of select="/rss/channel/description"/></p>
<div class="hint">這是 RSS 訂閱源。把這個網址複製到你的閱讀器（Reeder、Feedly、Inoreader 等）即可訂閱全文與朗讀音檔：<br/><code><xsl:value-of select="/rss/channel/link"/>rss.xml</code></div>
<xsl:for-each select="/rss/channel/item">
<div class="item">
<h2><a href="{link}"><xsl:value-of select="title"/></a></h2>
<div class="meta"><xsl:value-of select="pubDate"/><xsl:if test="category"> · <xsl:value-of select="category"/></xsl:if></div>
<p class="desc"><xsl:value-of select="description"/></p>
<xsl:if test="enclosure"><p class="audio">♪ <a href="{enclosure/@url}">聆聽朗讀音檔</a></p></xsl:if>
</div>
</xsl:for-each>
<p class="foot"><a href="{/rss/channel/link}">回到 SlowFolio 首頁</a></p>
</div></body></html>
</xsl:template>
</xsl:stylesheet>
