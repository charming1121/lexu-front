### 部署地址
101.37.27.1
root/DLDX98sg13szl
/data/wwwroot

### 开发环境

一：测试环境
目录/data/wwwroot
https://www.cdollar.cn/lesu-test

二：正式环境

目录/data/wwwroot
https://www.cdollar.cn/lesu-pro


### 打包指令

```ts
  npm run upload // 打包并上传/lesu-pro
  npm run test // 打包并上传/lesu-test
```

### 技术分析

1. 项目开发： vue3.x + vite + vue router + pinia + axios + typeScript + less
2. 代码编写规范： prettier + eslint
3. UI组件库： TDesign

### 项目结构

目录结构
```ts
├── README.md                         # 说明文档
├── index.html                        # 主 html 文件
├── package.json											# 项目依赖和脚本配置
├── node_modules                      # 项目依赖
├── patches 													# 项目补丁
├── public
│     └── favicon.ico
├── src                               # 页面代码
├── .env.produciton                   # 生产环境变量
├── .env.development                  # 开发环境变量
├── .eslintrc             						# eslint 规范
├── .prettierrc.js              			# prettier 规范
├── commitlint.config.js              # commintlint 规范
├── .npmrc              							# npm 配置文件
├── tsconfig.json                     # typescript 配置文件
├── stylelint.config.js            		# 样式规范配置
├── upload(.xx).js              			# 部署脚本文件
└── vite.config.js                    # vite 配置文件
```

目录代码结构
```ts
  src
├── App.vue
├── api                               # 请求层
│   ├── model                      		# 数据模型定义
│   └── modules                       	# 按模块划分的API接口
│       ├── caifuhao.ts             			# 财富号模块API
│       ├── ...
│       └── url.ts                    		# API相关的URL
├── assets                            # 资源层
├── components                        # 公共组件层
├── config                         	  # 配置文件层
├── constants                         # 常量层
│     └── index.ts
├── directives                     		# 自定义指令层
│   ├── model                     			# 指令模型
│   └── index.ts                    		
├── hooks                             # 钩子层
│     └── index.ts
├── layouts                           # 布局层
├── locales                        		# 国际化配置层
│   ├── lang                       			# 语言包
│   ├── index.ts                    		# 国际化入口
│   └── useLocale.ts                		# 语言切换hook
├── pages                             # 业务模块层
│     ├── channel                     # 一个页面组件
│     │     └── base
│     │           ├── components          # 该页面组件用到的子组件
│     │           ├── constants.tsx       # 该页面组件用到的常量
│     │           └── index.vue
│     ├── ...
│     └── user
│           ├── constants.ts
│           ├── index.less
│           ├── index.ts
│           └── index.vue
├── router                            # 路由层
│   ├── modules                    			# 按模块划分的路由
│   │   ├── channel.ts              			# 产品监控路由
│   │   ├── ...
│   │   └── user.ts                 			# 用户路由
│   └── index.ts                    		# 路由入口
├── store                             # pinia 状态管理层
│   ├── modules                    			# 按模块划分的状态
│   │   ├── notification.ts         			
│   │   ├── permission-fe.ts        			# roles控制菜单权限
│   │   ├── ...
│   │   └── user.ts                 			
│   └── index.ts                    		# 状态管理入口
├── style                             # 样式目录
│     ├── flex.less              				# flex布局
│     ├── ...
│     ├── layout.less                   # 全局样式布局
│     ├── reset.less                    # 对默认样式的重置
│     └── variables.less                # 模板样式 token
├── types                             # ts类型定义层
│   ├── axios.d.ts                  		# Axios类型定义
│   ├── env.d.ts                    		# 环境变量类型定义
│   ├── globals.d.ts                		# 全局类型定义
│   └── interface.d.ts              		# 接口类型定义
├── utils                          		# 工具层
│   ├── request                    			# 请求相关工具
│   ├── route                      			# 路由相关工具
│   ├── auth.ts                     		# 认证工具封装
│   ├── ...
│   └── versionCheck.ts             		# 版本检查工具封装
├── auto-import.d.ts                	# 自动导入类型定义文件
├── components.d.ts                 	# 自动导入组件类型定义文件
├── permission.ts                     # 路由权限逻辑
└── main.ts                           # 入口逻辑文件
```
