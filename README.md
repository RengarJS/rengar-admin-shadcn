[![Stars](https://img.shields.io/github/stars/RengarJS/rengar-admin-shadcn.svg?style=social&label=Star)](https://github.com/RengarJS/rengar-admin-shadcn/stargazers)
[![Forks](https://img.shields.io/github/forks/RengarJS/rengar-admin-shadcn.svg?style=social&label=Fork)](https://github.com/RengarJS/rengar-admin-shadcn/network/members)
[![License](https://img.shields.io/github/license/RengarJS/rengar-admin-shadcn.svg?color=green)](https://github.com/RengarJS/rengar-admin-shadcn/blob/main/LICENSE.txt)

[项目文档](https://rengar-admin-docs.rengarjs.cn)

[在线预览](https://www.rengar.site)

[Naive UI版本](https://github.com/RengarJS/rengar-admin-naive)

[element-plus版本](https://github.com/RengarJS/rengar-admin-element)

[Antdv Next版本](https://github.com/RengarJS/rengar-admin-antv-next)

> [!NOTE]
> 如果您觉得 `Rengar-admin` 对您有所帮助，或者您喜欢我们的项目，请在 GitHub 上给我们一个 ⭐️。您的支持是我们持续改进和增加新功能的动力！感谢您的支持！

## 简介

`rengar-admin`是一个基于`vue3.5`+`vite`+`shadcn-vue`+`typescript`的后台管理系统模板。开箱即用，完全免费。

## 特性

- 完全免费：完全开源免费，遵循 MIT 开源协议，你可以自由使用、修改和分发
- 维护积极：bug修复速度快，积极维护，不烂尾，有问题随时交流
- 生产环境验证： 真实的后端部署（非mock接口），提供开源的后端，经过生产环境验证，确保稳定性和性能
- 优雅的设计： 基于 shadcn-vue 精心打造，界面简洁美观，完美适配暗黑模式，代码简单易懂，无过度封装
- 先进技术栈： 采用 Vue 3.5 + Vite 7 + TypeScript + shadcn-vue + Pinia + Tailwind CSS 4 等前沿技术
- 智能路由： 创新的文件系统路由，根据目录结构自动生成路由配置，适配vue-router类型化路由
- 页面缓存增强： 特殊的路由缓存方案，自动注入组件名称，轻松实现多级路由的 KeepAlive 功能
- 类型安全： TypeScript 类型覆盖率 100%，配合 VS Code 享受智能提示，让代码更加健壮可靠
- 响应式布局： 响应式布局，支持 PC、平板、手机等设备，适配多种屏幕尺寸

## 为什么选择rengar-admin

目前市面上的很多后台模版存在臃肿、过渡封装问题，实际开发中可能并不需要那么多的功能，去改源码是一件很痛苦的事情。于是，决定自己实现一个轻量的后台模版，于是rengar-admin就诞生了。

rengar-admin的初心是只提供后台模板的基本功能，如：登录、权限、菜单、路由、布局、标签页、面包屑、主题切换、移动端适配等。任何跟业务相关的功能需自行开发，而且也不会引入非必要的 npm 包。

rengar一词来源于 lol 的英雄雷恩加尔的英文名称，以前很喜欢玩这个英雄。

## 项目截图

<img width="1836" height="1041" alt="Image" src="https://github.com/user-attachments/assets/34bfb161-9817-468e-aa5f-cc9a208a736f" />

<img width="1836" height="1041" alt="Image" src="https://github.com/user-attachments/assets/ae70519a-0719-4681-90ba-aff397a6770e" />

<img width="1836" height="1041" alt="Image" src="https://github.com/user-attachments/assets/07f999a3-f2d2-4695-842d-9a99da17e20f" />

<img width="1836" height="1041" alt="Image" src="https://github.com/user-attachments/assets/56e9ba1d-7439-4450-84a1-805e3bb3d613" />

<img width="1836" height="1041" alt="Image" src="https://github.com/user-attachments/assets/f8c3084f-8cbb-48c8-86ba-add752a8760c" />

## 静态部署与发版

使用 Node.js 22.9+、pnpm 和 SSH。在本地 `env/.env.production` 配置 `DEPLOY_SSH_HOST`、`DEPLOY_SSH_USER`、`DEPLOY_SSH_PORT`，密码登录时配置 `DEPLOY_SSH_PASSWORD`。不要提交凭据。

在干净的工作区运行 `pnpm run deploy`（与 `pnpm run release` 相同）。选择版本并确认更新日志后，脚本部署本站，健康检查通过后自动提交版本和日志，一次推送当前分支和版本标签，触发 GitHub Actions 创建 Release。无需手动推送。可用 `git config --local rengar.sshEnv /绝对路径/配置文件` 指定共享 SSH 配置。

部署默认使用 `https://rengar-admin-api.rengarjs.cn` 和根路径。服务器需安装文档仓库中的 `deploy/install-site.sh`，由共享 Nginx 提供静态文件。首页检查失败会自动回滚。
