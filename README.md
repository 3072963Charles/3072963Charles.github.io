# Charles Hu 的个人主页

主页负责介绍 Charles，学习分享保持独立。首页的导航顺序是「学习分享、首页、关于我」。主页首屏可直接进入资料页或个人介绍。「关于我」集中展示教育经历、荣誉与朋辈讲师经历，以及歌手和电影收藏。音乐卡片按 Charles 提供的《Lonely Christmas》和《夏夜最后的烟火》绘制冬夜窗景与夏夜烟火。电影卡片围绕《爱在黎明破晓时》的 Jesse、Céline 和维也纳，以及《真爱至上》的 Sam 与鼓组绘制原创矢量场景，没有使用唱片封面、电影海报或影片截图。资料页页首直接显示学习资料、学习路径和经验文章入口，没有大段个人介绍，标题没有句号。

两页返回的都是同一份 index.html。「关于我」为连续长页，也提供章节直达链接。正文字体栈优先使用「PingFang SC」，无法使用时回退到系统字体。静态 HTML 同时保留预览所需的个人介绍，网页数据则从 JSON 读取。

## 如何预览

解压 ZIP 并保留整个 charles-homepage 文件夹。直接双击 index.html 可预览本次交付的排版、图片与导航。浏览器对本地文件有读取限制，双击时展示 HTML 内保存的介绍和分类快照。

编辑 JSON 后，请在项目文件夹打开终端，运行下面的命令。浏览器访问 http://127.0.0.1:8000/ 即可查看配置生效后的完整站点。按 Ctrl+C 停止服务。

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

## 文件

- index.html 包含个人主页、窗景、签名及离线自介。
- resources.html 是独立学习分享页。链接末尾加 #resources、#paths 或 #articles 可直接进入对应栏目。
- assets/css/style.css 定义字体、配色、常用交互和布局。assets/css/profile.css 专门管理个人经历章节及电影、音乐记录。
- assets/js/main.js 负责导航、外观、个人配置和飞鸟动效。assets/js/library.js 只在学习分享页加载。
- assets/images/ 保存主页使用的透明线稿、纸纹、湖景和小图标。
- data/site.json 存放个人介绍和可选联系方式。data/resources.json 管理主题、资料、学习路径和文章。
- .nojekyll 用于静态托管。

## 修改个人信息

在 data/site.json 修改 displayName、siteTitle、identity、aboutTitle 和 about。about 数组中的每个字符串单独成段。修改 updatedAt 为实际更新日期，使用 YYYY-MM-DD 格式。

school、studyFocus、mentorIntro、currentFocus 可填写可以直接公开的完整短句，空白内容自动隐藏。githubUrl 填完整的 GitHub 地址，contactEmail 填公开邮箱。填入有效地址后才会显示相应链接。若要同步更新双击预览版和页面描述，请同时修改 index.html 中对应的静态文字。左上角是根据姓名设计的手写风字标，不是本人手写签名的扫描件。

## 维护学习分享

用 UTF-8 保存 data/resources.json。网页通过 HTTP 打开时只需编辑这份数据文件。categories 中用 id、label 定义分类。现有分类是 newcomer 新生入门、course 课程与方法、practice 技能与实践。

一份新资料对应 items 数组中的一个对象。填写时可以复制下面这份空白草稿，每条记录使用不同的 id。

```json
{
  "id": "",
  "title": "",
  "summary": "",
  "category": "course",
  "audience": "",
  "format": "",
  "origin": "original",
  "url": "",
  "updatedAt": "",
  "featured": false,
  "status": "draft"
}
```

summary 说明能解决什么问题，audience 写适用对象。format 可填写 PDF、文章、视频等。origin 可用 original、curated、recommended，对应原创、整理、推荐。url 可用站内相对路径或完整网页地址。updatedAt 填实际更新日期。确认标题、摘要、来源和链接后，将 status 改为 published。featured 为 true 的条目优先展示，其余按更新日期倒序排列。

更新已有资料请保留 id，以免学习路径里的引用失效。改回 draft 可以隐藏卡片与路径里的资料链接。静态托管会公开数据文件，私密草稿和联系方式应保存在站点目录之外。

paths 数组中的每条路径包含 title、audience、prerequisites、steps、next、status。steps 为有序数组，每一步用 title、action、outcome 说明任务和可验证的结果，resourceId 可指向已发布的资料。articles 数组中的文章填写 title、summary、category、date、url、status。路径和文章也需要使用 published 才会显示。

资源页自带初始分类快照，适合直接双击预览。编辑资料后应使用上面的本地 HTTP 预览命令查看实时 JSON 内容。

## 替换图片

本版将原 PDF 第一页裁去空白后导出为 assets/images/portrait-signature.png，并根据原笔迹提取透明背景的 portrait-ink.png。两个文件使用相同尺寸及位置。更换图片时请更新这两个网站图片，比例有变化时更新 index.html 中的图像宽高。原始 PDF 保存在网站文件夹之外，不参与发布。配图中的湖面、帆船、窗户和飞鸟是为页面绘制的装饰，不代表个人居住地或履历。

## 部署到 GitHub Pages

将 charles-homepage 文件夹内的 index.html、resources.html、assets、data、README.md 和 .nojekyll 上传到仓库根目录，然后在 GitHub 仓库的 Settings → Pages 中选从分支发布及根目录。个人主页仓库需按 GitHub 用户名命名为 username.github.io。若仓库命名为 charles-homepage，则通常会以 username.github.io/charles-homepage/ 作为项目站点发布。本站链接、样式和数据均使用相对路径，在这两种位置都能工作。当前不需要构建脚本或额外工作流。发布前检查仓库中的个人信息，因为 GitHub Pages 站点会对外公开访问。发布后分别打开主页、关于我和学习分享，确认图片、数据、筛选和页内链接正常。

## 待补内容与测试范围

个人介绍中的学校、专业、教育年限和荣誉由 Charles 提供。导生经历和兴趣也按 Charles 提供的信息整理。姓名、专业等 HTML 本地预览文字需要与 data/site.json 一同维护。GitHub 地址已设置为 Charles 的公开账号；尚未提供真实学习资料、文章或公开邮箱，因此资料区如实显示整理状态，没有虚构条目。暂未设置自定义域名。

在 Microsoft Edge 中检查了 320、375、390、430、768、820、1024、1280、1440 和 1920 像素宽度，主页和学习分享页均未发现横向溢出。在本地服务器下用 /charles-homepage/ 模拟 GitHub 项目页路径，确认样式、脚本、图像、数据和相对链接均正常。验证了导航、章节定位、来回切换和浏览器前进后退、刷新、键盘操作、明暗主题、苹方实际字体、减少动态效果和本地文件预览，并检查控制台。主页不请求 resources.json。用临时浏览器数据验证了资源分类筛选、草稿隐藏、学习路径和文章，测试条目没有写入公开文件。没有连接外部账号、测试真机 Safari 或发布到 GitHub Pages。
