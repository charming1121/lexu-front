import chalk from 'chalk'
import ora from 'ora'
import client from 'scp2'

export const startUpload = (path) => {
  const spinner = ora(chalk.green(`${path}>>>渠道：正在发布到服务器...`))
  spinner.start()
  client.scp(
    './dist/',
    {
      host: '101.37.27.1',
      port: '22',
      username: 'root',
      password: 'DLDX98sg13szl',
      path,
    },
    (err) => {
      spinner.stop()
      if (!err) {
        console.log(`${path}>>>渠道：项目发布完毕!`)
      } else {
        console.log('err', err)
      }
    },
  )
}
