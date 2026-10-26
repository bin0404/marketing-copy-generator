// Author: 李斌. Defense in depth for synthetic Node processes, including browser HTTP client.
import net from 'node:net'
import {allowedConnection} from './ci-safety.mjs'
const connect=net.Socket.prototype.connect
net.Socket.prototype.connect=function(...args){if(!allowedConnection(args))throw Error('C12_NON_LOOPBACK_NETWORK_DENIED');return Reflect.apply(connect,this,args)}
