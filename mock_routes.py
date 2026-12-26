# SPDX-License-Identifier: MPL-2.0
"""Synthetic identity projection. Does not connect to a provider."""
LOCAL = 'fixture-only'

def public(person):
    return dict(provider=person['provider'], model=LOCAL)
