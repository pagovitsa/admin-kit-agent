#!/usr/bin/env node
import { resolve } from 'node:path'
import { validate } from './starter/admin.mjs'
import { runDoctor } from './starter/doctor.mjs'

runDoctor(resolve(process.argv[2] || '.'), validate)
