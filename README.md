# Auction System

online auction site - spring boot backend, postgres, activemq for the proxy bidding / notifications, vanilla js frontend.

## how to run

need docker for the db + activemq + mailhog (fake smtp server so we can see the emails).

```bash
docker compose up db activemq mailhog -d
./mvnw spring-boot:run
```

then open http://localhost:8080

emails (auction winner / seller notifications) show up at http://localhost:8025, we didn't want to deal with real smtp.

to seed some items so the gallery isn't empty:
```bash
uv run seed.py
```

## trying it out

1. register a user at /features/auth
2. publish an item (or run seed.py for demo data instead)
3. open it in another browser / incognito, register a second user, place a bid

## notes

- proxy bidding runs async through activemq, resolves after the bid transaction commits
- there's a `/api/items/{id}/expire-now` endpoint for testing without waiting a minute
