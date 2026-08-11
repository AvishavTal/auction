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

## notes

- soft close - if someone bids in the last 5 min the auction gets +5 min, so people can't just snipe at the last second
- proxy bidding runs async through activemq, resolves after the bid transaction commits
- scheduler checks for expired auctions every 60 sec and picks the winner
- there's a `/api/items/{id}/expire-now` endpoint for testing without waiting a minute
- no tests, ran out of time
