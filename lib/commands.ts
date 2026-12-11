/**
 * Every `mastodon` command, with its usage and options, read from the clap definitions in
 * Fastodon's main.rs, bin/*.rs and lib/mastodon/cli/*.rs (dev branch, 96a9e3e).
 */

export type CommandGroup = "Server" | "Database" | "Tasks" | "Admin"

export interface CommandOption {
  names: string[]
  /** The placeholder for the value it takes; none for a flag. */
  value?: string
  default?: string
  choices?: string[]
}

export interface Command {
  group: CommandGroup
  command: string
  description: string
  /** The arguments after the command, as in USERNAME or [DOMAIN...]. */
  usage?: string
  options?: CommandOption[]
  /** The command's longer description, by paragraph. */
  details?: string[]
}

export const commands: Command[] = [
  {
    group: "Server",
    command: "server",
    description: "Web, worker and streaming in one process",
    options: [
      {
        names: [
          "--only"
        ],
        value: "PARTS",
        choices: [
          "web",
          "worker",
          "streaming"
        ]
      }
    ]
  },
  {
    group: "Server",
    command: "web",
    description: "Only the web server: the web app, the REST API and ActivityPub"
  },
  {
    group: "Server",
    command: "streaming",
    description: "Only the streaming API"
  },
  {
    group: "Server",
    command: "worker",
    description: "Only the background jobs"
  },
  {
    group: "Server",
    command: "prometheus-exporter",
    description: "A Prometheus metrics endpoint",
    options: [
      {
        names: [
          "-p",
          "--port"
        ],
        value: "PORT",
        default: "9394"
      },
      {
        names: [
          "-b",
          "--bind"
        ],
        value: "BIND",
        default: "localhost"
      },
      {
        names: [
          "--prefix"
        ],
        value: "PREFIX",
        default: "mastodon_"
      }
    ]
  },
  {
    group: "Database",
    command: "db-setup",
    description: "Create, migrate and seed the database"
  },
  {
    group: "Database",
    command: "migrate",
    description: "Run the database migrations"
  },
  {
    group: "Database",
    command: "seed",
    description: "Load the seed data"
  },
  {
    group: "Tasks",
    command: "setup",
    description: "The interactive setup wizard"
  },
  {
    group: "Tasks",
    command: "webpush-generate-vapid-key",
    description: "Print a new VAPID key pair for web push"
  },
  {
    group: "Tasks",
    command: "db-encryption-init",
    description: "Print new Active Record encryption secrets"
  },
  {
    group: "Tasks",
    command: "assets-generate-static-pages",
    description: "Render the static error pages into public/"
  },
  {
    group: "Tasks",
    command: "sidekiq-unique-jobs-delete-all-locks",
    description: "Clear stuck unique-job locks in Redis"
  },
  {
    group: "Tasks",
    command: "dev-populate-sample-data",
    description: "Fill a development database with sample data"
  },
  {
    group: "Admin",
    command: "self-destruct",
    description: "Erase the server from the federation",
    details: [
      "Erase the server from the federation by broadcasting account delete activities to all known other servers. This allows a \"clean exit\" from running a Mastodon server, as it leaves next to no cache behind on other servers.",
      "This command is always interactive and requires confirmation twice.",
      "No local data is actually deleted, because emptying the database or removing files is much faster through other, external means, such as e.g. deleting the entire VPS. However, because other servers will delete data about local users, but no local data will be updated (such as e.g. followers), there will be a state mismatch that will lead to glitches and issues if you then continue to run and use the server.",
      "So either you know exactly what you are doing, or you are starting from a blank slate afterwards by manually clearing out all the local data!"
    ]
  },
  {
    group: "Admin",
    command: "accounts rotate",
    description: "Generate and broadcast new keys",
    usage: "[USERNAME]",
    options: [
      {
        names: [
          "--all"
        ]
      }
    ],
    details: [
      "Generate and broadcast new RSA keys as part of security maintenance.",
      "With the --all option, all local accounts will be subject to the rotation. Otherwise, only the account specified by USERNAME will be processed."
    ]
  },
  {
    group: "Admin",
    command: "accounts create",
    description: "Create a new user account",
    usage: "USERNAME",
    options: [
      {
        names: [
          "--email"
        ],
        value: "EMAIL"
      },
      {
        names: [
          "--confirmed"
        ]
      },
      {
        names: [
          "--role"
        ],
        value: "ROLE"
      },
      {
        names: [
          "--reattach"
        ]
      },
      {
        names: [
          "--force"
        ]
      },
      {
        names: [
          "--approve"
        ]
      }
    ],
    details: [
      "Create a new user account with USERNAME and the e-mail address provided with --email.",
      "--confirmed skips the confirmation e-mail and activates the account immediately. --role supplies a role. --reattach attaches the new user to an old account with the chosen username; --force deletes a user still attached to that account. --approve approves the account."
    ]
  },
  {
    group: "Admin",
    command: "accounts modify",
    description: "Modify a user account",
    usage: "USERNAME",
    options: [
      {
        names: [
          "--role"
        ],
        value: "ROLE"
      },
      {
        names: [
          "--remove-role"
        ]
      },
      {
        names: [
          "--email"
        ],
        value: "EMAIL"
      },
      {
        names: [
          "--confirm"
        ]
      },
      {
        names: [
          "--enable"
        ]
      },
      {
        names: [
          "--disable"
        ]
      },
      {
        names: [
          "--disable-2fa"
        ]
      },
      {
        names: [
          "--disable-sign-in-token"
        ]
      },
      {
        names: [
          "--approve"
        ]
      },
      {
        names: [
          "--reset-password"
        ]
      }
    ],
    details: [
      "Modify a user account.",
      "--role updates the user's role and --remove-role demotes the user to a normal user. --email updates the e-mail address and --confirm confirms it. --disable locks the user out and --enable reverses that. --approve approves a pending account. --disable-2fa removes two-factor authentication. --disable-sign-in-token spares an account inactive for a long time the e-mailed security code at sign-in, for up to 96 hours. --reset-password replaces the password and prints the generated replacement."
    ]
  },
  {
    group: "Admin",
    command: "accounts delete",
    description: "Delete a user",
    usage: "[USERNAME]",
    options: [
      {
        names: [
          "--email"
        ],
        value: "EMAIL"
      },
      {
        names: [
          "--dry-run"
        ]
      }
    ],
    details: [
      "Remove a user account with USERNAME.",
      "With --email, select the user by e-mail address instead of username."
    ]
  },
  {
    group: "Admin",
    command: "accounts merge",
    description: "Merge two remote accounts into one",
    usage: "FROM TO",
    options: [
      {
        names: [
          "-f",
          "--force"
        ]
      }
    ],
    details: [
      "Merge two remote accounts specified by username@domain. TO is kept and FROM is removed. This is primarily intended to fix duplicates caused by remote servers changing domain.",
      "By default both accounts must have the same public key. Use --force to override this check."
    ]
  },
  {
    group: "Admin",
    command: "accounts backup",
    description: "Request a backup for a user",
    usage: "USERNAME",
    details: [
      "Request a new backup for the account with USERNAME.",
      "The backup is created asynchronously and the user receives an e-mail containing a link when it is ready."
    ]
  },
  {
    group: "Admin",
    command: "accounts cull",
    description: "Remove remote accounts that no longer exist",
    usage: "DOMAINS...",
    options: [
      {
        names: [
          "-c",
          "--concurrency"
        ],
        value: "CONCURRENCY",
        default: "5"
      },
      {
        names: [
          "--dry-run"
        ]
      }
    ],
    details: [
      "Query remote accounts to determine whether they still exist on their origin server and remove accounts that do not.",
      "Accounts with confirmed activity during the last week are excluded."
    ]
  },
  {
    group: "Admin",
    command: "accounts refresh",
    description: "Fetch remote user data and files",
    usage: "USERNAMES...",
    options: [
      {
        names: [
          "--all"
        ]
      },
      {
        names: [
          "--domain"
        ],
        value: "DOMAIN"
      },
      {
        names: [
          "-c",
          "--concurrency"
        ],
        value: "CONCURRENCY",
        default: "5"
      },
      {
        names: [
          "-v",
          "--verbose"
        ]
      },
      {
        names: [
          "--dry-run"
        ]
      }
    ],
    details: [
      "Fetch remote user data and files for one or more accounts.",
      "--all processes every remote account. --domain narrows processing to one domain. Otherwise, provide space-separated account names."
    ]
  },
  {
    group: "Admin",
    command: "accounts follow",
    description: "Make all local accounts follow account specified by USERNAME",
    usage: "USERNAME",
    options: [
      {
        names: [
          "-c",
          "--concurrency"
        ],
        value: "CONCURRENCY",
        default: "5"
      },
      {
        names: [
          "-v",
          "--verbose"
        ]
      }
    ]
  },
  {
    group: "Admin",
    command: "accounts unfollow",
    description: "Make all local accounts unfollow account specified by ACCT",
    usage: "USERNAME",
    options: [
      {
        names: [
          "-c",
          "--concurrency"
        ],
        value: "CONCURRENCY",
        default: "5"
      },
      {
        names: [
          "-v",
          "--verbose"
        ]
      }
    ]
  },
  {
    group: "Admin",
    command: "accounts reset-relationships",
    description: "Reset all follows and/or followers for a user",
    usage: "USERNAME",
    options: [
      {
        names: [
          "--follows"
        ]
      },
      {
        names: [
          "--followers"
        ]
      }
    ],
    details: [
      "Reset follows and/or followers for USERNAME.",
      "--follows unfollows everyone and then restores the follows a new account would receive. --followers removes all followers."
    ]
  },
  {
    group: "Admin",
    command: "accounts approve",
    description: "Approve pending accounts",
    usage: "[USERNAME]",
    options: [
      {
        names: [
          "-n",
          "--number"
        ],
        value: "NUMBER"
      },
      {
        names: [
          "--all"
        ]
      }
    ],
    details: [
      "Approve pending accounts: all with --all, the oldest number with --number, or one account identified by USERNAME."
    ]
  },
  {
    group: "Admin",
    command: "accounts prune",
    description: "Prune remote accounts that never interacted with local users",
    options: [
      {
        names: [
          "-c",
          "--concurrency"
        ],
        value: "CONCURRENCY",
        default: "5"
      },
      {
        names: [
          "--dry-run"
        ]
      }
    ],
    details: [
      "Prune remote accounts that follow no local accounts, are not followed locally, have no locally stored statuses, have not been mentioned, have not favourited local posts, and are not muted or blocked locally."
    ]
  },
  {
    group: "Admin",
    command: "accounts migrate",
    description: "Migrate a local user to another account",
    usage: "USERNAME",
    options: [
      {
        names: [
          "--force"
        ]
      },
      {
        names: [
          "--replay"
        ]
      },
      {
        names: [
          "--target"
        ],
        value: "TARGET"
      }
    ],
    details: [
      "--replay repeats the last migration in case remote servers did not process its Move activity. --target specifies a new account to migrate to. --force permits a migration when the account currently redirects elsewhere."
    ]
  },
  {
    group: "Admin",
    command: "cache clear",
    description: "Clear out the cache storage"
  },
  {
    group: "Admin",
    command: "cache recount",
    description: "Update hard-cached counters",
    usage: "KIND",
    options: [
      {
        names: [
          "-c",
          "--concurrency"
        ],
        value: "CONCURRENCY",
        default: "5"
      },
      {
        names: [
          "-v",
          "--verbose"
        ]
      }
    ],
    details: [
      "Update hard-cached counters of TYPE by counting referenced records from scratch. TYPE can be \"accounts\" or \"statuses\".",
      "It may take a very long time to finish, depending on the size of the database."
    ]
  },
  {
    group: "Admin",
    command: "canonical_email_blocks find",
    description: "Find a given e-mail address in the canonical e-mail blocks",
    usage: "EMAIL",
    details: [
      "When suspending a local user, a hash of a \"canonical\" version of their e-mail address is stored to prevent them from signing up again.",
      "This command can be used to find whether a known email address is blocked."
    ]
  },
  {
    group: "Admin",
    command: "canonical_email_blocks remove",
    description: "Remove a canonical e-mail block",
    usage: "EMAIL",
    details: [
      "When suspending a local user, a hash of a \"canonical\" version of their e-mail address is stored to prevent them from signing up again.",
      "This command allows removing a canonical email block."
    ]
  },
  {
    group: "Admin",
    command: "domains purge",
    description: "Remove accounts from a DOMAIN without a trace",
    usage: "DOMAIN...",
    options: [
      {
        names: [
          "-c",
          "--concurrency"
        ],
        value: "CONCURRENCY",
        default: "5"
      },
      {
        names: [
          "-v",
          "--verbose"
        ]
      },
      {
        names: [
          "--dry-run"
        ]
      },
      {
        names: [
          "--limited-federation-mode"
        ]
      },
      {
        names: [
          "--by-uri"
        ]
      },
      {
        names: [
          "--include-subdomains"
        ]
      },
      {
        names: [
          "--purge-domain-blocks"
        ]
      }
    ],
    details: [
      "Remove all accounts from a given DOMAIN without leaving behind any records. Unlike a suspension, if the DOMAIN still exists in the wild, it means the accounts could return if they are resolved again.  When the --limited-federation-mode option is given, instead of purging accounts from a single domain, all accounts from domains that have not been explicitly allowed are removed from the database.  When the --by-uri option is given, DOMAIN is used to match the domain part of actor URIs rather than the domain part of the webfinger handle. For instance, an account that has the handle `foo@bar.com` but whose profile is at the URL `https://mastodon-bar.com/users/foo`, would be purged by either `tootctl domains purge bar.com` or `tootctl domains purge --by-uri mastodon-bar.com`.  When the --include-subdomains option is given, not only DOMAIN is deleted, but all subdomains as well. Note that this may be considerably slower.  When the --purge-domain-blocks option is given, also purge matching domain blocks."
    ]
  },
  {
    group: "Admin",
    command: "domains crawl",
    description: "Crawl all known peers, optionally beginning at START",
    usage: "[START]",
    options: [
      {
        names: [
          "-c",
          "--concurrency"
        ],
        value: "CONCURRENCY",
        default: "50"
      },
      {
        names: [
          "-f",
          "--format"
        ],
        value: "FORMAT",
        default: "summary",
        choices: [
          "summary",
          "domains",
          "json"
        ]
      },
      {
        names: [
          "-x",
          "--exclude-suspended"
        ]
      }
    ],
    details: [
      "Crawl the fediverse by using the Mastodon REST API endpoints that expose all known peers, and collect statistics from those peers, as long as those peers support those API endpoints. When no START is given, the command uses this server's own database of known peers to seed the crawl.  The --concurrency (-c) option controls the number of threads performing HTTP requests at the same time. More threads means the crawl may complete faster.  The --format (-f) option controls how the data is displayed at the end. By default (`summary`), a summary of the statistics is returned. The other options are `domains`, which returns a newline-delimited list of all discovered peers, and `json`, which dumps all the aggregated data raw.  The --exclude-suspended (-x) option means that domains that are suspended instance-wide do not appear in the output and are not included in summaries. This also excludes subdomains of any of those domains."
    ]
  },
  {
    group: "Admin",
    command: "email_domain_blocks list",
    description: "List blocked e-mail domains",
    options: [
      {
        names: [
          "--only-blocked"
        ]
      },
      {
        names: [
          "--only-with-approval"
        ]
      }
    ],
    details: [
      "By default this command lists all domains in the email domain block list and their associated MX records (if included).",
      "If the --only-blocked option is provided, this command will list only email domains that are fully blocked from signup.",
      "If the --only-with-approval option is provided, this command will list only email domains that are allowed to be used but require manual approval.",
      "The --only-blocked and --only-with-approval options are mutually exclusive."
    ]
  },
  {
    group: "Admin",
    command: "email_domain_blocks add",
    description: "Block e-mail domain(s)",
    usage: "DOMAIN...",
    options: [
      {
        names: [
          "--with-dns-records"
        ]
      },
      {
        names: [
          "--allow-with-approval"
        ]
      }
    ],
    details: [
      "Blocking an e-mail domain prevents users from signing up with e-mail addresses from that domain. You can provide one or multiple domains to the command.",
      "When the --with-dns-records option is given, an attempt to resolve the given domains' MX records will be made and the results will also be blocked. This can be helpful if you are blocking an e-mail server that has many different domains pointing to it as it allows you to essentially block it at the root.",
      "When the --allow-with-approval option is set, the email domains provided will have to be manually approved for signup."
    ]
  },
  {
    group: "Admin",
    command: "email_domain_blocks remove",
    description: "Remove e-mail domain blocks",
    usage: "DOMAIN..."
  },
  {
    group: "Admin",
    command: "emoji import",
    description: "Import emoji from a TAR GZIP archive at PATH",
    usage: "PATH",
    options: [
      {
        names: [
          "--prefix"
        ],
        value: "PREFIX"
      },
      {
        names: [
          "--suffix"
        ],
        value: "SUFFIX"
      },
      {
        names: [
          "--overwrite"
        ]
      },
      {
        names: [
          "--unlisted"
        ]
      },
      {
        names: [
          "--category"
        ],
        value: "CATEGORY"
      }
    ],
    details: [
      "Imports custom emoji from a TAR GZIP archive specified by PATH.",
      "Existing emoji will be skipped unless the --overwrite option is provided, in which case they will be overwritten.",
      "You can specify a --category under which the emojis will be grouped together.",
      "With the --prefix option, a prefix can be added to all generated shortcodes. Likewise, the --suffix option controls the suffix of all shortcodes.",
      "With the --unlisted option, the processed emoji will not be visible in the emoji picker (but still usable via other means)"
    ]
  },
  {
    group: "Admin",
    command: "emoji export",
    description: "Export emoji to a TAR GZIP archive at PATH",
    usage: "PATH",
    options: [
      {
        names: [
          "--category"
        ],
        value: "CATEGORY"
      },
      {
        names: [
          "--overwrite"
        ]
      }
    ],
    details: [
      "Exports custom emoji to 'export.tar.gz' at PATH.",
      "The --category option dumps only the specified category. If this option is not specified, all emoji will be exported.",
      "The --overwrite option will overwrite an existing archive."
    ]
  },
  {
    group: "Admin",
    command: "emoji purge",
    description: "Remove all custom emoji",
    options: [
      {
        names: [
          "--remote-only"
        ]
      },
      {
        names: [
          "--suspended-only"
        ]
      }
    ],
    details: [
      "Removes all custom emoji.",
      "With the --remote-only option, only remote emoji will be deleted.",
      "With the --suspended-only option, only emoji from suspended servers will be deleted."
    ]
  },
  {
    group: "Admin",
    command: "feeds build",
    description: "Build home and list feeds for one or all users",
    usage: "[USERNAME]",
    options: [
      {
        names: [
          "--all"
        ]
      },
      {
        names: [
          "-c",
          "--concurrency"
        ],
        value: "CONCURRENCY",
        default: "5"
      },
      {
        names: [
          "-v",
          "--verbose"
        ]
      },
      {
        names: [
          "--dry-run"
        ]
      },
      {
        names: [
          "--skip-filled-timelines"
        ],
        value: "SKIP_FILLED_TIMELINES"
      }
    ],
    details: [
      "Build home and list feeds that are stored in Redis from the database.",
      "With the --skip-filled-timelines, timelines which contain more than half the maximum number of posts will be skipped.",
      "With the --all option, all active users will be processed. Otherwise, a single user specified by USERNAME."
    ]
  },
  {
    group: "Admin",
    command: "feeds clear",
    description: "Remove all home and list feeds from Redis"
  },
  {
    group: "Admin",
    command: "feeds vacuum",
    description: "Remove home feeds of inactive users from Redis",
    details: [
      "Running this task should not be needed in most cases, as Mastodon will automatically clean up feeds from inactive accounts every day.",
      "However, this task is more aggressive in order to clean up feeds that may have been missed because of bugs or database mishaps."
    ]
  },
  {
    group: "Admin",
    command: "ip_blocks add",
    description: "Add one or more IP blocks",
    usage: "IP...",
    options: [
      {
        names: [
          "--severity"
        ],
        value: "SEVERITY",
        choices: [
          "sign_up_requires_approval",
          "sign_up_block",
          "no_access"
        ]
      },
      {
        names: [
          "-c",
          "--comment"
        ],
        value: "COMMENT"
      },
      {
        names: [
          "-d",
          "--duration"
        ],
        value: "DURATION"
      },
      {
        names: [
          "-f",
          "--force"
        ]
      }
    ],
    details: [
      "Add one or more IP blocks. You can use CIDR syntax to block IP ranges. You must specify --severity of the block. All options will be copied for each IP block you create in one command.",
      "You can add a --comment. If an IP block already exists for one of the provided IPs, it will be skipped unless you use the --force option to overwrite it."
    ]
  },
  {
    group: "Admin",
    command: "ip_blocks remove",
    description: "Remove one or more IP blocks",
    usage: "IP...",
    options: [
      {
        names: [
          "-f",
          "--force"
        ]
      }
    ],
    details: [
      "Remove one or more IP blocks. Normally, only exact matches are removed. If you want to ensure that all of the given IP addresses are unblocked, you can use --force which will also remove any blocks for IP ranges that would cover the given IP(s)."
    ]
  },
  {
    group: "Admin",
    command: "ip_blocks export",
    description: "Export blocked IPs",
    options: [
      {
        names: [
          "-f",
          "--format"
        ],
        value: "FORMAT",
        choices: [
          "plain",
          "nginx"
        ]
      }
    ],
    details: [
      "Export blocked IPs. Different formats are supported for usage with other tools. Only blocks with no_access severity are returned."
    ]
  },
  {
    group: "Admin",
    command: "maintenance fix-duplicates",
    description: "Fix duplicates in database and rebuild indexes",
    details: [
      "Delete or merge duplicate accounts, statuses, emojis, and other records, then rebuild indexes.",
      "This is useful when database indexes have been corrupted, including by operating-system locale data changes.",
      "Mastodon must be stopped before this potentially destructive and long-running command is used."
    ]
  },
  {
    group: "Admin",
    command: "media remove",
    description: "Remove remote media files, headers or avatars",
    options: [
      {
        names: [
          "-d",
          "--days"
        ],
        value: "DAYS",
        default: "7"
      },
      {
        names: [
          "--prune-profiles"
        ]
      },
      {
        names: [
          "--remove-headers"
        ]
      },
      {
        names: [
          "--include-follows"
        ]
      },
      {
        names: [
          "-c",
          "--concurrency"
        ],
        value: "CONCURRENCY",
        default: "5"
      },
      {
        names: [
          "-v",
          "--verbose"
        ]
      },
      {
        names: [
          "--dry-run"
        ]
      },
      {
        names: [
          "--keep-interacted"
        ]
      }
    ],
    details: [
      "Removes locally cached copies of media attachments (and optionally profile headers and avatars) from other servers. By default, only media attachments are removed. The --days option specifies how old media attachments have to be before they are removed. In case of avatars and headers, it specifies how old the last webfinger request and update to the user has to be before they are pruned. It defaults to 7 days. If --keep-interacted is specified, any media attached to a status that was favourited, bookmarked, quoted, replied to, or reblogged by a local account will be preserved. If --prune-profiles is specified, only avatars and headers are removed. If --remove-headers is specified, only headers are removed. If --include-follows is specified along with --prune-profiles or --remove-headers, all non-local profiles will be pruned irrespective of follow status. By default, only accounts that are not followed by or following anyone locally are pruned."
    ]
  },
  {
    group: "Admin",
    command: "media remove-orphans",
    description: "Scan storage and check for files that do not belong to existing media attachments",
    options: [
      {
        names: [
          "--start-after"
        ],
        value: "START_AFTER"
      },
      {
        names: [
          "--prefix"
        ],
        value: "PREFIX"
      },
      {
        names: [
          "--fix-permissions"
        ]
      },
      {
        names: [
          "--dry-run"
        ]
      }
    ],
    details: [
      "Scans file storage for files that do not belong to existing media attachments. Because this operation requires iterating over every single file individually, it will be slow.  Please mind that some storage providers charge for the necessary API requests to list objects."
    ]
  },
  {
    group: "Admin",
    command: "media refresh",
    description: "Fetch remote media files",
    options: [
      {
        names: [
          "--account"
        ],
        value: "ACCOUNT"
      },
      {
        names: [
          "--domain"
        ],
        value: "DOMAIN"
      },
      {
        names: [
          "--status"
        ],
        value: "STATUS"
      },
      {
        names: [
          "--days"
        ],
        value: "DAYS"
      },
      {
        names: [
          "-c",
          "--concurrency"
        ],
        value: "CONCURRENCY",
        default: "5"
      },
      {
        names: [
          "-v",
          "--verbose"
        ]
      },
      {
        names: [
          "--dry-run"
        ]
      },
      {
        names: [
          "--force"
        ]
      }
    ],
    details: [
      "Re-downloads media attachments from other servers. You must specify the source of media attachments with one of the following options:  Use the --status option to download attachments from a specific status, using the status local numeric ID.  Use the --account option to download attachments from a specific account, using username@domain handle of the account.  Use the --domain option to download attachments from a specific domain.  Use the --days option to limit attachments created within days.  By default, attachments that are believed to be already downloaded will not be re-downloaded. To force re-download of every URL, use --force."
    ]
  },
  {
    group: "Admin",
    command: "media usage",
    description: "Calculate disk space consumed by Mastodon"
  },
  {
    group: "Admin",
    command: "media lookup",
    description: "Lookup where media is displayed by passing a media URL",
    usage: "URL"
  },
  {
    group: "Admin",
    command: "preview_cards remove",
    description: "Remove preview card media",
    options: [
      {
        names: [
          "--days"
        ],
        value: "DAYS",
        default: "180"
      },
      {
        names: [
          "-c",
          "--concurrency"
        ],
        value: "CONCURRENCY",
        default: "5"
      },
      {
        names: [
          "-v",
          "--verbose"
        ]
      },
      {
        names: [
          "--dry-run"
        ]
      },
      {
        names: [
          "--link"
        ]
      }
    ],
    details: [
      "Removes local thumbnails for preview cards.",
      "The --days option sets the age a preview card must be before attached media will be removed. Preview cards will not be re-fetched unless the link is posted again two weeks after the last usage, so it is not recommended to delete preview card media from within the last 14 days.",
      "With the --link option, only media from link-type preview cards will be deleted, skipping video and photo cards."
    ]
  },
  {
    group: "Admin",
    command: "search deploy",
    description: "Create or update the search indexes and fill them",
    options: [
      {
        names: [
          "-c",
          "--concurrency"
        ],
        value: "CONCURRENCY",
        default: "5"
      },
      {
        names: [
          "-b",
          "--batch-size"
        ],
        value: "BATCH_SIZE",
        default: "100"
      },
      {
        names: [
          "--only"
        ],
        value: "ONLY"
      },
      {
        names: [
          "--import"
        ]
      },
      {
        names: [
          "--no-import"
        ]
      },
      {
        names: [
          "--clean"
        ]
      },
      {
        names: [
          "--no-clean"
        ]
      },
      {
        names: [
          "--reset-chewy"
        ]
      },
      {
        names: [
          "--only-mapping"
        ]
      }
    ]
  },
  {
    group: "Admin",
    command: "settings registrations open",
    description: "Open registrations"
  },
  {
    group: "Admin",
    command: "settings registrations approved",
    description: "Require approval for new registrations",
    options: [
      {
        names: [
          "--require-reason",
          "--require-invite-text"
        ]
      },
      {
        names: [
          "--no-require-reason",
          "--no-require-invite-text"
        ]
      }
    ]
  },
  {
    group: "Admin",
    command: "settings registrations close",
    description: "Close registrations"
  },
  {
    group: "Admin",
    command: "statuses remove",
    description: "Remove unreferenced statuses",
    options: [
      {
        names: [
          "--days"
        ],
        value: "DAYS",
        default: "90"
      },
      {
        names: [
          "-b",
          "--batch-size"
        ],
        value: "BATCH_SIZE",
        default: "1000"
      },
      {
        names: [
          "--continue"
        ]
      },
      {
        names: [
          "--clean-followed"
        ]
      },
      {
        names: [
          "--skip-status-remove"
        ]
      },
      {
        names: [
          "--skip-media-remove"
        ]
      },
      {
        names: [
          "--compress-database"
        ]
      }
    ],
    details: [
      "Remove statuses that are not referenced by local user activity, such as ones that came from relays, or belonging to users that were once followed by someone locally but no longer are.  It also removes orphaned records and performs additional cleanup tasks such as updating statistics and recovering disk space.  This is a computationally heavy procedure that creates extra database indices before commencing, and removes them afterward."
    ]
  },
  {
    group: "Admin",
    command: "upgrade storage-schema",
    description: "Upgrade storage schema of various file attachments to the latest version",
    options: [
      {
        names: [
          "--dry-run"
        ]
      },
      {
        names: [
          "-v",
          "--verbose"
        ]
      }
    ],
    details: [
      "Iterates over every file attachment of every record and, if its storage schema is outdated, performs the necessary upgrade to the latest one. In practice this means e.g. moving files to different directories.",
      "Will most likely take a long time."
    ]
  }
]
