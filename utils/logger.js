require('dotenv').config({ path: `.env.${process.env.NODE_ENV}` })
const { createLogger, format, transports, level } = require('winston');
const { combine, timestamp, label, printf } = format;
const path = require("path")


const logFormat = printf(({ level, message, timestamp }) => {
    return `${timestamp}  [${level}]: ${message}`;
  });

const devLogger=()=>{
return createLogger({ 
    level : "debug",
    format: combine(
        format.colorize(),
        timestamp({format:"HH:mm:ss"}),
        logFormat
      ),
  transports: [
    
    new transports.Console()
  ],
});
}

const productionLogger=()=>{
return createLogger({
    level : "info",
    format: combine(
        timestamp(),
        logFormat
      ),
  transports: [
    new transports.Console(),
    new transports.File({
        filename: path.resolve(__dirname, '../logs/Error.log') // relative to project
      })
  ],
});
}

let logger = null

if (process.env.NODE_ENV == 'development' || process.env.NODE_ENV == 'uat') {
    logger = devLogger()
  }else if(process.env.NODE_ENV == 'production') {
    logger = productionLogger()
  }else{
    logger = devLogger()
  }
  module.exports = logger